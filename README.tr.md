# FACEIT için Demo Yerleştirici

[English](README.md) · [Web sitesi](https://sametkiziltas.github.io/faceit-demo-placer/tr/)

Windows için bir Chrome eklentisi. FACEIT'ten bir CS2 demosu indirdiğinde:

1. dosyayı açar (`.dem.zst`, `.dem.gz` veya düz `.dem`),
2. kısa bir adla CS2 klasörüne (`game\csgo`) koyar,
3. `playdemo` komutunu panoya kopyalar.

Sonra CS2 konsolunu açıp Ctrl+V ve Enter'a basman yeterli.

<img src="docs/popup-tr.png" width="340" alt="Yerleştirilen demoların listelendiği eklenti penceresi; her demonun yanında Kopyala düğmesi var">

## Kurulum

Bunu yalnızca bir kez yaparsın.

1. [faceit-demo-placer.zip dosyasını indir](https://github.com/sametkiziltas/faceit-demo-placer/releases/latest/download/faceit-demo-placer.zip).
2. Zip'e sağ tıkla, **Tümünü Ayıkla**'yı seç ve çıkan klasörü aç.
3. `install.bat` dosyasına çift tıkla. "Windows kişisel bilgisayarınızı korudu" uyarısı çıkarsa nedeni dosyanın imzalı olmamasıdır. Güveniyorsan **Ek bilgi → Yine de çalıştır**'a bas. Yeşil "Yardımcı kuruldu." yazısını bekle.
4. Chrome'da `chrome://extensions` sayfasını aç.
5. Sağ üst köşeden **Geliştirici modu**nu aç.
6. **Paketlenmemiş öğe yükle**'ye bas, klasör kutusunda Ctrl+V yap ve **Klasör Seç**'e tıkla. Yolu kurulum senin için kopyalamış olur. Panoda yoksa şunu kullan: `%LOCALAPPDATA%\FaceitDemo\extension`
7. Eklentinin simgesine tıkla. "Hedef: …" yazısının yanında CS2 klasörünü görüyorsan hazır.

## Demo izleme

1. CS2'de **Ayarlar → Oyun → Geliştirici Konsolunu Etkinleştir**'i aç.
2. FACEIT maç sayfasında **Watch Demo**'ya bas ve "Demo hazır" bildirimini bekle.
3. CS2 konsolunu aç, Ctrl+V yap ve Enter'a bas.

Aynı kurulum Edge ve Brave için de ayar yapar, ama bu tarayıcılarda denenmedi.

## Bilmen gerekenler

- Demo yerleşince indirilen dosya silinir. Bunu eklenti penceresinden kapatabilirsin.
- Kopyalanan komut, o an panoda olanın yerine geçer.
- `1-640d15fa-…-1-1.dem.zst` dosyası `faceit_640d15fa.dem` olur. Serinin sonraki haritaları `_m2`, `_m3` ekini alır.
- Eklenti ve yardımcı hiçbir yere veri göndermez.

## Neden ayrıca kurulum var?

Eklentiler İndirilenler klasörünün dışına yazamaz. Dosyayı açıp taşıma işini küçük bir PowerShell yardımcısı (`host/host.ps1`) yapar. `%LOCALAPPDATA%\FaceitDemo` içine kurulur, yönetici izni istemez ve yalnızca eklenti çağırınca çalışır.

## Güncelleme ve kaldırma

Güncellemek için yeni `install.bat`'ı çalıştır, sonra eklenti kartındaki yenile simgesine bas.
Kaldırmak için `uninstall.bat`'ı çalıştır ve eklentiyi sil. Demoların yerinde kalır.

## Destek

İşine yaradıysa [bana bir kahve ısmarlayabilirsin](https://buymeacoffee.com/sametkiziltas).

## Lisans

[MIT](LICENSE). [facebook/zstd](https://github.com/facebook/zstd/releases/tag/v1.5.7) projesinin resmi `zstd.exe` 1.5.7 dosyasını [BSD lisansıyla](host/zstd-LICENSE.txt) içerir.

Resmi olmayan bir projedir; FACEIT veya Valve ile bağlantısı yoktur.
