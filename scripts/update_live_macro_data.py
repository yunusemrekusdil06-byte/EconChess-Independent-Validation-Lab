#!/usr/bin/env python3
"""
EconChess Weekly Live Macro Snapshot Pipeline
Fetches verified live indicators for the 10 real economies (TR, US, DE, GB, JP, CN, IT, FR, CA, BR)
from TCMB EVDS3, FRED, IMF DataMapper, and ECB Frankfurter FX.
Writes econchess/data/live_macro_snapshot.json with strict sanity bounds and previous-snapshot fallback.
"""

import datetime
import json
import os
import urllib.error
import urllib.request
from pathlib import Path

UA = 'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)'

COUNTRIES = {
    'TR': {'iso3': 'TUR', 'currency': 'TRY', 'fred_res': 'TRESEGTRM052N', 'fred_rate': None},
    'US': {'iso3': 'USA', 'currency': 'USD', 'fred_res': 'TRESEGUSM052N', 'fred_rate': 'FEDFUNDS'},
    'DE': {'iso3': 'DEU', 'currency': 'EUR', 'fred_res': 'TRESEGDEM052N', 'fred_rate': 'ECBDFR'},
    'GB': {'iso3': 'GBR', 'currency': 'GBP', 'fred_res': 'TRESEGGBM052N', 'fred_rate': 'IR3TIB01GBM156N'},
    'JP': {'iso3': 'JPN', 'currency': 'JPY', 'fred_res': 'TRESEGJPM052N', 'fred_rate': 'IRSTCI01JPM156N'},
    'CN': {'iso3': 'CHN', 'currency': 'CNY', 'fred_res': 'TRESEGCNM052N', 'fred_rate': 'IRSTCI01CNM156N'},
    'IT': {'iso3': 'ITA', 'currency': 'EUR', 'fred_res': 'TRESEGITM052N', 'fred_rate': 'ECBDFR'},
    'FR': {'iso3': 'FRA', 'currency': 'EUR', 'fred_res': 'TRESEGFRM052N', 'fred_rate': 'ECBDFR'},
    'CA': {'iso3': 'CAN', 'currency': 'CAD', 'fred_res': 'TRESEGCAM052N', 'fred_rate': 'IRSTCI01CAM156N'},
    'BR': {'iso3': 'BRA', 'currency': 'BRL', 'fred_res': 'TRESEGBRM052N', 'fred_rate': 'IRSTCI01BRM156N'},
}

BOUNDS = {
    'populationM': (10.0, 2000.0),
    'fxRate': (0.2, 500.0),
    'fxReserves': (5.0, 5000.0),
    'policyRate': (-1.0, 90.0),
    'inflation': (-5.0, 120.0),
    'unemployment': (1.0, 35.0),
    'debtGdp': (5.0, 320.0),
    'gdp': (100.0, 45000.0),
    'currentAccount': (-20.0, 20.0),
}


def in_bounds(key, val):
    if val is None or not isinstance(val, (int, float)):
        return False
    lo, hi = BOUNDS.get(key, (-1e9, 1e9))
    return lo <= val <= hi


def fetch_json(url, extra_headers=None, timeout=16):
    headers = {'User-Agent': UA, 'Accept': 'application/json'}
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode('utf-8', errors='replace'))


def fetch_frankfurter():
    try:
        j = fetch_json('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR,GBP,JPY,CNY,CAD,BRL')
        return j.get('rates', {}), j.get('date', '')
    except Exception as e:
        print(f'[WARN] Frankfurter FX failed: {e}')
        return {}, ''


def fetch_imf_indicator(indicator):
    iso3_list = '/'.join(c['iso3'] for c in COUNTRIES.values())
    url = f'https://www.imf.org/external/datamapper/api/v1/{indicator}/{iso3_list}'
    try:
        j = fetch_json(url, timeout=18)
        return (j.get('values') or {}).get(indicator) or {}
    except Exception as e:
        print(f'[WARN] IMF {indicator} failed: {e}')
        return {}


def latest_imf_val(series_dict, max_year=None):
    if not isinstance(series_dict, dict):
        return None, None
    cap = max_year or datetime.date.today().year
    years = sorted([int(y) for y in series_dict.keys() if y.isdigit() and int(y) <= cap], reverse=True)
    for y in years:
        v = series_dict.get(str(y))
        if isinstance(v, (int, float)):
            return round(float(v), 2), str(y)
    return None, None


def fetch_fred_latest(series_id, api_key):
    if not series_id or not api_key:
        return None, None
    url = f'https://api.stlouisfed.org/fred/series/observations?series_id={series_id}&api_key={api_key}&file_type=json&sort_order=desc&limit=5'
    try:
        j = fetch_json(url, timeout=14)
        for obs in j.get('observations', []):
            val_s = obs.get('value', '')
            if val_s and val_s != '.':
                return float(val_s), obs.get('date', '')
    except Exception as e:
        print(f'[WARN] FRED {series_id} failed: {e}')
    return None, None


def fetch_tcmb_evds3(series_code, api_key, days_back=60):
    if not api_key:
        return None, None
    today = datetime.date.today()
    start = today - datetime.timedelta(days=days_back)
    url = (
        f'https://evds3.tcmb.gov.tr/igmevdsms-dis/'
        f'series={series_code}&startDate={start.strftime("%d-%m-%Y")}&endDate={today.strftime("%d-%m-%Y")}&type=json'
    )
    field_key = series_code.replace('.', '_')
    try:
        j = fetch_json(url, extra_headers={'key': api_key}, timeout=16)
        items = j.get('items') or []
        for item in reversed(items):
            raw = item.get(field_key)
            if raw not in (None, '', 'null'):
                return float(raw), item.get('Tarih', '')
    except Exception as e:
        print(f'[WARN] TCMB EVDS3 {series_code} failed: {e}')
    return None, None


def main():
    repo_root = Path(__file__).resolve().parent.parent
    out_path = repo_root / 'econchess' / 'data' / 'live_macro_snapshot.json'
    out_path.parent.mkdir(parents=True, exist_ok=True)

    prev_data = {}
    if out_path.exists():
        try:
            prev_data = json.loads(out_path.read_text(encoding='utf-8')).get('countries', {})
        except Exception:
            prev_data = {}

    fred_key = os.environ.get('FRED_API_KEY', '').strip()
    tcmb_key = os.environ.get('TCMB_EVDS_API_KEY', '').strip()

    fx_rates, fx_date = fetch_frankfurter()
    imf_pop = fetch_imf_indicator('LP')
    imf_gdp = fetch_imf_indicator('NGDPD')
    imf_cpi = fetch_imf_indicator('PCPIPCH')
    imf_unemp = fetch_imf_indicator('LUR')
    imf_debt = fetch_imf_indicator('GGXWDG_NGDP')
    imf_ca = fetch_imf_indicator('BCA_NGDPD')

    tcmb_res_m, tcmb_res_date = fetch_tcmb_evds3('TP.AB.TOPLAM', tcmb_key, days_back=75)
    tcmb_fx, tcmb_fx_date = fetch_tcmb_evds3('TP.DK.USD.A.YTL', tcmb_key, days_back=30)

    snapshot_countries = {}
    for code, meta in COUNTRIES.items():
        iso3 = meta['iso3']
        prev_c = prev_data.get(code, {})
        c_obj = {'sources': {}}

        def assign(field, val, src_label, dt_str):
            if in_bounds(field, val):
                c_obj[field] = round(float(val), 2)
                c_obj['sources'][field] = {'source': src_label, 'date': dt_str}
            elif field in prev_c:
                c_obj[field] = prev_c[field]
                if field in (prev_c.get('sources') or {}):
                    c_obj['sources'][field] = prev_c['sources'][field]

        # 1. Population (millions) & Macro structural anchors from IMF DataMapper
        pop_v, pop_y = latest_imf_val(imf_pop.get(iso3))
        assign('populationM', pop_v, 'IMF DataMapper', pop_y or '')

        gdp_v, gdp_y = latest_imf_val(imf_gdp.get(iso3))
        assign('gdp', gdp_v, 'IMF DataMapper', gdp_y or '')

        cpi_v, cpi_y = latest_imf_val(imf_cpi.get(iso3))
        assign('inflation', cpi_v, 'IMF DataMapper', cpi_y or '')

        un_v, un_y = latest_imf_val(imf_unemp.get(iso3))
        assign('unemployment', un_v, 'IMF DataMapper', un_y or '')

        debt_v, debt_y = latest_imf_val(imf_debt.get(iso3))
        assign('debtGdp', debt_v, 'IMF DataMapper', debt_y or '')

        ca_v, ca_y = latest_imf_val(imf_ca.get(iso3))
        assign('currentAccount', ca_v, 'IMF DataMapper', ca_y or '')

        # 2. FX Rate (TCMB EVDS3 for TR primary, Frankfurter ECB for all)
        cur = meta['currency']
        if code == 'TR' and tcmb_fx is not None:
            assign('fxRate', tcmb_fx, 'TCMB EVDS3', tcmb_fx_date)
        elif cur == 'USD':
            assign('fxRate', 1.0, 'USD Base', fx_date)
        elif cur in fx_rates:
            assign('fxRate', fx_rates[cur], 'ECB Frankfurter', fx_date)

        # 3. FX Reserves ($B): TCMB EVDS3 weekly gross reserves for TR, FRED IMF reserves for others
        if code == 'TR' and tcmb_res_m is not None:
            assign('fxReserves', tcmb_res_m / 1000.0, 'TCMB EVDS3 (TP.AB.TOPLAM)', tcmb_res_date)
        else:
            f_res, f_res_d = fetch_fred_latest(meta['fred_res'], fred_key)
            if f_res is not None:
                res_b = f_res / 1e9 if f_res > 1e6 else (f_res / 1000.0 if f_res > 5000 else f_res)
                assign('fxReserves', res_b, 'FRED / IMF Reserves', f_res_d)

        # 4. Policy Rate from FRED (non-TR; TR policy rate kept anchored or fetched when available)
        if meta['fred_rate']:
            f_rate, f_rate_d = fetch_fred_latest(meta['fred_rate'], fred_key)
            if f_rate is not None:
                assign('policyRate', f_rate, 'FRED Policy Rate', f_rate_d)

        snapshot_countries[code] = c_obj

    payload = {
        'schemaVersion': '2.0.0',
        'updatedAt': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'updatedDate': datetime.date.today().isoformat(),
        'pipeline': 'TCMB EVDS3 + FRED + IMF DataMapper + ECB Frankfurter',
        'countries': snapshot_countries,
    }
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'WROTE {out_path} ({len(snapshot_countries)} countries)')
    for k, v in snapshot_countries.items():
        print(f"  {k}: pop={v.get('populationM')}M fx={v.get('fxRate')} res=${v.get('fxReserves')}B rate={v.get('policyRate')}% cpi={v.get('inflation')}% debt={v.get('debtGdp')}%")


if __name__ == '__main__':
    main()
