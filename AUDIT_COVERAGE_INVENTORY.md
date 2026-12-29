# EconChess denetim kapsamı envanteri — F0-M37 sonrası

Bu belge, denetim kayıtlarının okunmasına dayanan yönetim envanteridir. Yeni deney yapılmadı; “incelendi” hatasız veya bilimsel olarak doğrulandı demek değildir. Kapsam, kaynak sürümü SHA-256 d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e ile sınırlıdır.

## Sınıflandırma ve ölçütler

Aşağıdaki “kısmi” tanımı: ilgili işlev için mevcut kanıt vardır ancak entegrasyon, sınır, çok dönemli yol, temsil edici senaryo, ampirik kalibrasyon veya kabul kapsamından en az biri eksiktir. “Kanıt bulunamadı”, hiç yapılmadığının ispatı değildir; bu envanterde kapanış kanıtı saptanmamıştır.

| Alan | Durum | Kayıtlı kanıt | Kapanış için asgari ölçüt |
|---|---|---|---|
| Döviz, UIP, CDS ve rezerv | Kısmi | M25, M27; EC-F024, kur doyumu | Birim ve stok-akım sözleşmesi kararlaştırılmış; sınır, müdahale ve terminale kadar yollar, UI/entegrasyon doğrulanmış; açık farklar sınıflanmış |
| Dış ticaret ve cari denge | Kısmi | M26–M27, EC-F023–024 | Mallar/hizmetler ve cari denge bağlantısı, dönem/birimler ve rezervlere aktarım bağımsız referanslarla; UI metinleri ve patikalar doğrulanmış |
| GSYH, büyüme, çıktı açığı ve işsizlik | Kısmi | M28–M29, EC-F025–029 | Düzey, büyüme dönüşümü, potansiyel/açık sözleşmesi, sınırlamalar ve işsizlik eşiği çoklu senaryo ve arayüzle kontrol edilmiş |
| Enflasyon ve fiyat düzeyi | Kısmi | M24, M30, M36; EC-F030, F047 | Dönem birimi, fiyat düzeyi/deflatör kapsamı, Phillips katkıları ve gösterimin birbirleriyle sözleşmesi doğrulanmış |
| Kamu maliyesi ve borç | Kısmi | M11, M31, EC-F032–034 | Bütçe-borç stok akımı, vade/kur bileşimi ve dönem/birimler gerçek model sözleşmesiyle uzlaştırılmış; sınır ve yollar test edilmiş |
| Bankacılık, kredi ve para | Kısmi | M19–20, M32–33; EC-F035–039 | Bilanço ve mevcut/olmayan stokların sınırları açık; NIM/NPL/CAR ile para-rezerv kanalları bağımsız muhasebe ve entegre yollarla test edilmiş |
| Hanehalkı ve mikro-makro aktarım | Kısmi | M21–23B, EC-F021–022 | Borç/varlık akışı, gelir-tüketim, ajan sırası/tohum ve mikro-makro geri besleme çoklu senaryo ile ve terminal durdurularak sınanmış |
| Dağılım, Gini ve Lorenz | Kısmi | M34, EC-F040–042 | Tanım/ağırlıklandırma, sınırlar, farklı örneklem boyutları ve tam arayüz sunumu matematiksel referansla karşılaştırılmış |
| Beklenti, güven ve politik ekonomi | Kısmi | M13–16, M15B/C | Sıralama, eşikler, hafıza ve siyasi katman açık/kapalı senaryolar, çoklu başlangıç ve gerçek kontrolörle doğrulanmış |
| Performans karnesi ve kriz cezaları | Kısmi | M35, EC-F043–046 | Tüm puanlar, tavanlar, iletişim etkisi ve terminal raporu gerçek oyun akışında sınırlarla test edilmiş |
| Açıklamalar, şoklar ve dönem sonu raporu | Kısmi | M36, EC-F047–049 | Açıklama katkıları ve olay geçmişi motor verisiyle uyumlu veya açıkça sezgisel; terminal olayların gösterimi gerçek arayüzde test edilmiş |
| Tahmin, IRF, belirsizlik, karşıolgusal | Kısmi | M37, EC-F050–054 | Tahmin bağlamı, şok tanımı, bant yorumu, terminalde duruş ve karşıolgusal ayrıştırma uçtan uca sınanmış |
| Risk pusulası ve erken uyarı | Kısmi | M09, EC-F014; M38 aday | Sıfır ve eşik durumları, puan/olasılık ayrımı, bağımsız referans ve UI erişimi test edilmiş |
| Tam oyun, arayüz ve terminal entegrasyonu | Kapanış kanıtı bulunamadı | Plan faz 3; izole DOM/kontrolör kanıtları vardır | Önceden tanımlı senaryo ve kabul ölçütleriyle pilot oyunlar, Q8 öncesi/Q9–16, terminalde duruş ve kayıtlar doğrulanmış; planın 250 sayısı geçicidir |
| Geniş stres ve ajan ablasyonu | Kapanış kanıtı bulunamadı | Plan faz 4; bazı izole stres ve tohum deneyleri vardır | Önceden belirlenmiş kapsam, tohumlar, senaryolar ve ajan kapatma karşılaştırmaları bitmiş, kanıtlanmış |
| Tarihsel örnek dışı doğrulama | Kapanış kanıtı bulunamadı | Plan faz 5 | Veri kaynakları, ayrılmış dönem, karşılaştırma ölçüleri ve hata sonuçları bağımsız kaydedilmiş |
| Bağımsız nihai inceleme | Kapanış kanıtı bulunamadı | Plan faz 6 | Kaynak/kanıt yeniden üretimi, yöntem ve açık sınırlamaların ayrı değerlendirici tarafından incelenmesi |

## Ölçülebilir ilerleme — kapsam sınırlı

Bu ilk envanter 17 geniş denetim alanı tanımlar: 13 alanda en az bir kayıtlı inceleme, 4 alanda aşama kapanış kanıtı bulunamadı. 13/17 = yaklaşık %76 **yalnızca en az bir inceleme izi olan alan oranıdır**. Bu tamamlanma, test kapsamı veya kalan emek yüzdesi değildir. Hiçbir alan yukarıdaki tüm kapanış ölçütleri doğrulanmadan tamamlanmış sayılmadı. Kategoriler eşit ağırlıklı değildir; eksiksiz kaynak fonksiyon envanteri yapılmadığı için alan listesi geçicidir.

## Karar: denetim önce, çözüm sonra

Kullanıcı talimatı: tüm denetim kapsamı bitirilecek; ardından ayrı bir dosyada bulgular kısa, tekil maddeler halinde, kanıt bağlantıları ve doğrulanmış/açık/yorum ayrımıyla toparlanacak. Örtüşen kayıtlar kök nedene göre birleştirilecek; sayıları önceden 100 varsayılmayacak. Sonra bağımlılıklar ve önem esas alınarak yaklaşık 10–12 düzeltme fazı değerlendirilecek; sayı bulguların niteliğine göre değişebilir. Şimdiden üretim onarımı yapılmaz. Kapanış kriterleri: kapsam envanteri gözden geçirilmiş, her alanda kanıt ya da açık kapsam dışı kararı, bütünleşik oyun ve stres testleri ile planlanan tarihsel ve bağımsız inceleme yapılmış veya neden yapılmadığı kayda geçmiş olmalıdır. Yalnızca testlerin çalışmış olması tüm bilimsel iddiaların doğrulandığı anlamına gelmez.

## Arşiv ve ihtiyat

F0-M12B/C sonraki belgeleri M07, M10, M11 özgün dosyalarının aktarıldığını söyler; eski task satırlarında partial değerleri kalmıştır. Görev durumu append-only geçmiş olarak ele alınmalı, sonradan yapılan arşiv kapatması dosya/bloba bakılarak yorumlanmalıdır. F0-M37 testlerinde koruma mekanizması yalnızca denetim betiğindedir, üretim düzeltmesi değildir. F0-M37 ilk test betiğindeki sözdizimi hatası ve onarılmış betik arşivlenmiştir.

Son kontrol noktası bu belge eklenmeden önce: 39b1e46c9aaae03dc39b76de6a14705825a1b6a9.
