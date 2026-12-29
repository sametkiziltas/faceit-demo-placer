# FACEIT için Demo Yerleştirici

[English](README.md) · [Web sitesi](https://sametkiziltas.github.io/faceit-demo-placer/tr/)

FACEIT demolarını CS2'de izlemek için bir Chrome eklentisi. Bir demo indirdiğinde:

1. dosyayı açar (`.dem.zst`, `.dem.gz` veya düz `.dem`),
2. kısa bir adla `İndirilenler\FACEIT` klasörüne kaydeder,
3. `playdemo` komutunu panoya kopyalar,
4. **Şimdi izle**'ye basınca CS2'yi açar.

Sonra CS2 konsolunda Ctrl+V ve Enter'a basman yeterli. Ayrıca bir program kurmazsın.

<img src="docs/popup-tr.png" width="340" alt="Demoların listelendiği eklenti penceresi; her demonun yanında Kopyala ve İzle düğmeleri var">

## Kurulum

Bunu yalnızca bir kez yaparsın.

1. [faceit-demo-placer.zip dosyasını indir](https://github.com/sametkiziltas/faceit-demo-placer/raw/main/docs/faceit-demo-placer.zip).
2. Zip'e sağ tıkla ve **Tümünü Ayıkla**'yı seç. Çıkan klasörü Belgeler gibi kalıcı bir yerde tut, çünkü Chrome eklentiyi oradan çalıştırır.
3. Chrome'da `chrome://extensions` sayfasını aç.
4. Sağ üst köşeden **Geliştirici modu**nu aç.
5. **Paketlenmemiş öğe yükle**'ye bas ve çıkardığın klasörün içindeki `extension` klasörünü seç.
6. Adres çubuğunun yanındaki yapboz simgesine bas ve eklentiyi sabitle.

## Demo izleme

1. Yalnızca bir kez: CS2'de **Ayarlar → Oyun → Geliştirici Konsolunu Etkinleştir**'i aç.
2. FACEIT maç sayfasında **Watch Demo**'ya bas. Eklenti ilk seferde demoları okumak için izin isteyebilir: simgesine tıkla, sonra **İzin ver**'e bas.
3. "Demo hazır" bildirimi gelince **Şimdi izle**'ye bas. CS2 açılır.
4. Ana menüde konsolu aç, Ctrl+V yap ve Enter'a bas.

3. adımdaki tıklamayı atlamak için eklenti penceresinde **Demo hazır olunca CS2'yi hemen aç** seçeneğini işaretle. Oynarken demo indiriyorsan kapalı bırak.

Demo zaten bilgisayarında mı? Eklentinin simgesine tıkla. Chrome'la daha önce indirdiğin demolar orada listelenir. **Demo dosyası ekle** ile bilgisayarındaki herhangi bir `.dem`, `.dem.zst` veya `.dem.gz` dosyasını da açabilirsin.

## Bilmen gerekenler

- Açılmış demolar çoğu zaman 300 MB'ı geçer. İşin bitince eskileri `İndirilenler\FACEIT` klasöründen sil.
- Kopyalanan komut, o an panoda olanın yerine geçer.
- Eklenti hiçbir yere veri göndermez. [Gizlilik](https://sametkiziltas.github.io/faceit-demo-placer/tr/privacy/)

## 1. sürümden geçiş

1. sürüm `install.bat` kullanıyordu ve Windows'un Smart App Control özelliği bunu engelliyor. 2. sürümde buna gerek yok. Eskisi sende çalışıyorduysa yenisini yüklemeden önce onun `uninstall.bat` dosyasını çalıştır ve eski eklentiyi kaldır.

## Destek

İşine yaradıysa [bana bir kahve ısmarlayabilirsin](https://buymeacoffee.com/sametkiziltas).

## Lisans

[MIT](LICENSE). [fzstd](https://github.com/101arrowz/fzstd) kütüphanesini [MIT lisansıyla](extension/vendor/fzstd-LICENSE.txt) kullanır.

Resmi olmayan bir projedir; FACEIT veya Valve ile bağlantısı yoktur.
