# Visual fix pass v3 — 8 December 2026

Ref-00 **sudah dibuka dan dilihat langsung dengan image viewer**, bersama keempat screenshot v2 sebelum perubahan. Empat screenshot v3 kemudian dibuka berdampingan dengan ref-00, dalam `shots/comparison-*-v3.jpg`. Bentuk topi tinggi, syal cabai merah, jas/celemek taco putih-merah, baju dan bandana biru Ronin, celemek hitam, mie krem melingkar, wajan hitam berapi, lampion merah-kuning dan neon pink/cyan ditiru dari gambar yang terlihat, bukan deskripsi saja.

## Perbaikan bentuk (§1)

1. Piramida cokelat di tengah dihapus. Diganti stan BBQ dengan awning bergaris, tusuk sate terpisah, grill, meja dan papan harga. Tidak ada lagi bidang segitiga kosong.
2. Title: papan TACOS dinaikkan di atas topi; RAMEN di sisi kanan di bawah saldo koin. Nama utama dan subjudul masuk papan, utuh. Senjata Titan diperkecil hanya pada title agar tidak masuk tombol FIGHT; seluruh tubuh tetap masuk layar.
3. EL TACO TRUCK dipindah ke ruang antara fighter, di atas wajan/mie dan digambar setelah string lights. Nama utuh pada idle awal. Saat fighter berpindah/lompat, occlusion dunia tetap mungkin; tidak ada gameplay atau collision yang diubah untuk memaksakan keterbacaan setiap saat.
4. Titan dilebarkan 18% pada transform gambar saja; tinggi gambar keduanya naik 2,5%. Torso, wajah, celana, celemek, sepatu dan lengan diberi kurva/volume serta cel shadow. Outline karakter 4–5 unit lebih kuat dari detail dunia. `FIGHTERS.scale`, posisi spawn, collision, hitbox, damage dan tempo tetap.
5. Wajah/preview ditata ulang: potret Ronin tidak lagi kosong, mie melewati atas kepala dan sisi tubuh, teks BBQ kanan tidak terbalik, nama dan subtitle select/shop tidak memotong topi/wajah. Kedua fighter, skin, HUD, select, shop dan pose hasil memakai renderer karakter yang sama.

## Audit inventaris ref-00 (§2)

Legenda: **baru** = ditambah/digambar ulang pada pass ini; **dipertahankan** = sudah ada, tetap berfungsi; **adaptasi** = hadir tetapi tidak identik dengan ilustrasi.

| Detail gambar | Hasil v3 |
|---|---|
| HUD TACO CHEF kuning-oranye | Baru; label mengikuti identitas fighter bila posisi ditukar. |
| Ikon taco di HUD | Baru, beserta potret kepala Titan yang detail. |
| HUD RAMEN CHEF cyan | Baru; potret Ronin juga diperbaiki framing-nya. |
| Ikon mangkuk ramen HUD | Baru, mie dan mangkuk merah. |
| Health bar kiri merah–kuning | Baru; gradien horizontal, nilai HP asli tetap. |
| Health bar kanan cyan–biru | Baru; identitas mengikuti fighter. |
| Persentase kuning di bawah HP | Baru, dihitung dari HP sebenarnya. |
| Timer bingkai gelap-emas berhias | Baru ornamen sudut dan format menit:detik. **Tidak membekukan 01:23**: ronde tetap 60 detik; Training menampilkan ∞. |
| ROUND 1 di bawah timer | Dipertahankan, mengikuti ronde sebenarnya; R1 pada 512 untuk ruang baca. |
| SUPER kuning kiri/cyan kanan dan label | Baru palet sesuai fighter di meter atas dan bawah; angka/meter tidak diubah. |
| Topi Titan putih tinggi | Digambar ulang, lebih tinggi, lobus melengkung, pleat dan shadow. |
| Emblem taco pada topi | Dipertahankan, ikut framing potret. |
| Syal leher merah bermotif cabai | Baru bentuk scarf lebar, ekor, motif cabai dengan tangkai hijau. |
| Jas putih dengan kancing | Dipertahankan/diperhalus; bahu, lipatan dan shadow berwarna. |
| Celemek merah dengan saku taco | Baru saku, drape melengkung dan lipatan; emblem taco dipertahankan. |
| Celana putih bermotif taco | Ditambah pola taco pada kedua kaki, siluet lebih melengkung. |
| Bot cokelat | Digambar ulang toe/cuff melengkung, cel highlight, sole dan tali. |
| Lengan berotot | Diperlebar visual, bicep/forearm shadow, garis otot dan genggaman. Lengan depan kini memanjang dari bahu dengan bidang otot, bukan sambungan hampir nol; anatomi masih lebih sederhana dari ref. |
| Titan marah berteriak | Mulut terbuka dengan gigi/lidah dan alis tegas, termasuk idle. |
| Jenggot tipis Titan | Ditambah chin beard dan garis stubble; mulut terbuka digambar di atas layer jenggot agar tidak tertutup dan tampak menyeringai. |
| Tetes keringat | Baru di kedua wajah dengan highlight. |
| Wajan hitam | Palet diubah dari abu metalik menjadi hitam/cokelat gelap; pegangan tetap di tangan. Skin emas tetap emas. |
| Api kuning-oranye pada wajan | Baru lidah api berlapis, gerak lembut dan inti krem. |
| Percikan dan speed lines | Baru percikan kecil pada api; trail serang/partikel kontak dipertahankan. |
| Bandana biru Ronin bermotif mangkuk | Baru palet biru dan tiga emblem mangkuk. |
| Baju biru bermotif ramen | Baru palet biru dan motif tambahan di bahu/sleeve. |
| Celemek hitam dengan emblem mangkuk | Diperpanjang hingga paha dengan drape hitam kebiruan dan lipatan; emblem mangkuk dipertahankan. Sabuk/ekor pinggang menjadi biru gelap sesuai ref. |
| Celana biru gelap | Dipertahankan dengan bidang cel shadow; stance visual dilebarkan pada kaki dan sneakers, tanpa mengubah hitbox. |
| Sneakers biru-putih | Baru sole putih, tali silang dan aksen cyan. |
| Ekspresi fokus marah | Mata/alis digambar ulang dengan kurva; ekspresi tetap lebih sederhana daripada ref. |
| Ekor bandana | Dipertahankan, bergerak bersama pose; bukan simulasi kain tersendiri. |
| Sumpit | Dipertahankan, garis ganda/outline dan genggaman. |
| Lasso mie panjang melingkar | Baru empat helai membentuk busur besar di atas kepala dan sekeliling tubuh, tanpa memotong mata. |
| Uap ramen | Baru tiga kurva uap bergerak di dekat sumpit/lasso; uap mangkuk stan dipertahankan. |
| TACOS — EXTRA SPICY! pink/kuning neon | Diperbaiki letaknya; label utama pink dan subjudul kuning utuh. |
| Cabai merah dan kuning bergantungan | Palet gantungan ditambah kuning; merah/hijau dipertahankan. Bentuk masih versi stilisasi. |
| Taco bergantungan | Baru taco kuning berisi selada/tomat pada rail kiri. |
| Lampion kuning berpola pusaran merah | Baru dengan spiral, rusuk dan tutup. |
| Keranjang lime/sayur | Baru peti anyaman berisi lime hijau, tomat dan sayuran. |
| Papan kecil BBQ SKEWERS | Baru kiri/kanan dengan harga 15; teks kanan tidak tercermin. |
| Peti kubis/tomat/mentimun | Baru mentimun panjang beralur dan kubis berurat, tomat merah di peti. |
| Cabai di tanah | Baru bentuk lengkung bertangkai, bukan confetti saja. |
| Bola lampu string hangat | Baru string kedua dengan 19 bohlam kuning, lengkung kabel; string lampion warna-warni dipertahankan. |
| Langit malam biru gelap + gedung | Palet langit menjadi navy, facade lebih teduh; jendela hangat dan depth kota dipertahankan. |
| Papan tengah BBQ SKEWERS | Baru stan tengah, menu SATAY 15 / GRILL 25. Dipindah ke muka counter agar tidak tertutup wajan pada idle awal. |
| Neon pink minuman bubble tea | Baru dua papan gelas dengan sedotan dan pearl. |
| Truk hijau EL TACO TRUCK | Truk turquoise/hijau dipertahankan; nameboard dipindah dan berwarna hijau-kuning. |
| Jendela, roda, menu pada truk | Dipertahankan: serving window, dua roda/hub, gambar taco serta MENU / TACO 20 / SALSA 5. Harga shop tidak berubah. |
| Teks komik HIT! | Baru starburst kecil pada render pop damage ketika hit sungguhan terjadi; tidak menjadi hiasan permanen di idle. |
| Ledakan benturan, tetesan beterbangan | Partikel hit/super dipertahankan. Tampak saat kontak, bukan pada screenshot idle. Tidak mengubah damage/hitstop. |
| RAMEN — 24H NOODLES cyan | Dipertahankan/diposisikan ulang; subjudul diberi dash, cahaya cyan. |
| Ikon mangkuk pada papan RAMEN | Baru ikon mangkuk kecil dengan mie di sisi kanan papan RAMEN; ikon juga ada di HUD, bandana, baju/apron dan counter. |
| Lampion merah dan kuning di kanan | Baru lampion besar berusuk, di samping lampion warna-warni kecil. |
| Daun bawang hijau bergantungan | Baru empat ikat, batang/daun memanjang dan tali krem. |
| Cabai merah kanan | Dipertahankan, bersama palet merah/kuning/hijau. |
| BUBBLE TEA + gelas neon pink | Baru label kanan dan ikon gelas/pearl; nameboard dipindah ke atas kepala crowd agar tidak tertutup pada idle awal. |
| Lampion bertulisan Jepang biru/putih | **Adaptasi:** glyph ら biru pada lampion kertas putih-krem dan kuning; bukan menyalin seluruh tulisan vertikal Jepang pada ref. |
| Awan uap kanan bawah | Baru kurva uap ground, uap counter dan delapan puff awan transparan di kanan bawah; tetap lebih tipis daripada awan besar pada ref. |
| Cobblestone | Digambar ulang menjadi paving bulat offset, warna batu abu hangat, edge highlight dan variasi. Edge dan posisi diberi variasi deterministik; pola keseluruhan masih lebih teratur daripada batu ref. |
| Daun kubis/sisa makanan/puing | Baru daun berurat, kepingan tortilla dan cabai lengkung pada 24 titik; sampah makanan kecil dipertahankan. |
| Asap/uap tanah tipis | Baru tujuh kurva transparan naik/berayun; tidak menutup HUD. |
| Kubis utuh kiri/kanan bawah | Baru dua kepala kubis berurat dan highlight. |
| Kerumunan | Dipertahankan animasi kepala/tangan, berwarna, ikut cheer. Wajah crowd masih sederhana. |
| Saturasi kaya, outline tebal, cel-shaded | Dipertegas pada karakter, lampion, neon dan makanan; warna bayangan dibuat terpisah dari bidang terang. Detail micro/hatching belum setara gambar ref. |

## Semua tampilan karakter (§3)

- Arena, title, HUD face portraits, dua kartu pilih karakter, dua preview shop, kedua skin dan pose menang/kalah hasil memakai `paintCharacter` yang sama. Tidak ada fallback ikon karakter segitiga/bintang yang digunakan sebagai gambar fighter.
- Avatar HUD Ronin diperiksa setelah perbaikan offset; kepala dan wajah tampak dalam lingkaran.
- Select/shop: gambar diperkecil agar topi, api dan busur mie tidak menabrak header/subtitle. Screenshot tambahan tersimpan sebagai `select-1024-v3.png`, `shop-titan-1024-v3.png`, `shop-ronin-1024-v3.png`.
- Hasil masih memperlihatkan pose fighter dunia di belakang panel hasil; tidak dibuat fighter/gambar karakter baru.

## Verifikasi

Suite lama dijalankan kembali: browser-check, input-check, menu-storage, review-check, local-match, played-matches, mode-check, local-touch, audio-performance dan final-captures. Run browser-check pertama gagal pada kontak proyektil dengan waktu tunggu tetap ketika capture/browser lain berjalan bersamaan. Run ulang **tanpa browser lain** lulus seluruh cek, termasuk kontak proyektil, dua Super, reward, shop/storage, touch dan nol page error. Satu run performa akhir juga gagal (median 33,4 ms), lalu run ulang terisolasi lulus pada 16,8 ms. Jadi performa host bervariasi dan bukan jaminan 60 FPS stabil. Semua kegagalan tetap disimpan dalam `qa/v3-checks.txt`, tidak dihapus.

Pertandingan CPU benar-benar dimainkan melalui keyboard: menang 2–0 dan kalah 0–2, rematch berhasil. Pertandingan penuh Local 2P dan next-round/rematch lulus. Audio/performance: 26 cue menghasilkan sinyal; run akhir median frame 1080p 16,8 ms (~59,5 FPS), p95 66,7 ms pada host Chromium software. Audio tidak diubah dan tidak dinilai lewat pendengaran manusia. Telepon nyata, Safari, dan selera seni Rey belum diuji.

`qa/visual-scope-v3.json` membuktikan prefix spesifikasi fighter/audio/state serta suffix seluruh simulation/AI/input sama dengan commit dasar (normalisasi whitespace). Diff tambahan pada menu shop hanya transform preview, bukan aturan beli. Brief dan referensi lama tidak disentuh. V2 tetap tersimpan. Tidak ada deploy/submit atau perubahan game lain.

## Verdict dan batas

**Estimasi subjektif kemiripan visual sekitar 60–65%.** Identitas warna, kostum, motif, props pasar dan struktur HUD sudah jauh lebih dekat; empat screenshot v3 rapi sebagai kandidat review; ini bukan bukti bahwa target seni Rey telah disetujui. **Ini belum reproduksi ilustrasi ref-00**: anatomi, gestur rendah/dinamis, tekstur/hatching, bentuk truk dan kedalaman lighting masih lebih sederhana; mata, tangan, cel shade dan crowd belum mempunyai kepadatan gambar aslinya. Menyebutnya 100% akan menyesatkan. Nit yang tersisa: dekor neon/label kecil tidak sepenuhnya terbaca di 512; tulisan Jepang dan besarnya uap masih adaptasi seperti dicatat per baris. Papan dunia juga dapat tertutup ketika fighter bergerak, walau nama utama truk utuh pada idle yang diperiksa.

Standar wajib Slice 2 dibuat di `../VISUAL-STANDARD-SLICE2.md`; spek baru `../refs/ref-14-kebab-knight-spec.md` dan `ref-15-dessert-duchess-spec.md`. Salinan ketiganya disertakan dalam `docs/` agar ikut commit repo game. Referensi Sashimi ref-09 dan Smokehouse ref-10 tidak diubah. Tidak ada fighter Slice 2 yang dibangun.
