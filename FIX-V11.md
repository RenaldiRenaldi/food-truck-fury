# FIX V11 — konstruksi tubuh dan guard

Base `178d211`; source SHA-256 `ad8d3e88cd4491102383ec22c284daed8cd027467aeeb01570c30c665ad60f31`.

**Verdict: konstruksi boneka v10fix sudah diganti, tetapi target 100% sama dengan Tekken BELUM tercapai.** Ini bukan persetujuan visual Rey. Tubuh masih ilustrasi prosedural; jangan menyamakan kelulusan pemeriksaan teknis dengan kelulusan gerak Tekken.

## Perubahan nyata

- Tinju berupa blok kepalan melengkung, empat bidang ruas dan ibu jari terlipat; bola tangan dihapus.
- Silinder/poligon lurus dan lingkaran lutut/siku diganti kontur Bézier paha, betis, deltoid dan lengan bawah. Ada belly otot, taper pergelangan, ridge lutut, lipatan dan bidang bayangan. Volume saling overlap di sambungan.
- Torso mempunyai kontur dada yang lebih lebar, bidang dada/side plane, bahu miring dan sternum/lapel yang berpindah menurut chest yaw. Pinggang mengikuti hip yaw berlawanan.
- Topi dikompresi vertikal 0,37 terhadap puncak kepala: ekstra 103 menjadi sekitar 38 unit pada koordinat ilustrasi (sekitar 24 setelah skala kepala). Kepala diperkecil 0,69 → 0,62; panjang lengan 63+61 → 53+49 agar tangan tidak jauh melayang.
- Base bodyY Titan/Ronin -22/-16 → +7/+5, pinggul sekitar -125/-127 sebelum napas. Guard depan x100/96 →64/61; belakang ke sisi pipi. Dua guard terlihat di atas torso. Kuda-kuda staggered lebih rendah.
- Sepatu mempunyai shaft, tumit, toe box melengkung, sol dan tali. Kaki tumpu roundhouse lebih rendah; chamber dan tendangan horizontal dipertahankan.
- Launcher lebih rendah saat aktif (+20), dengan lean dan busur spinal tambahan; tidak lagi tiang lurus.
- Juggle membuka lengan dan memberi asimetri kaki. KO membalik pole lutut, membuka kaki menjadi lebih panjang/asimetris, melengkungkan spine dan menurunkan tangan.
- Stride/bob jalan dikurangi menjadi 24/5 agar langkah guard lebih pendek.

Batas perubahan dibuktikan di `qa/v11-scope-results.json`: kode sebelum pose dan setelah painter identik byte-for-byte dengan base. Gameplay/frame data/damage, mode, shop, musik, kontrol dan layout menu tidak berubah.

## Perbandingan jujur terhadap Tekken asli

Screenshot Rey `1000273158_0_b1n8.jpg`, concept yang disetujui, semua studi yang diwajibkan dan 11 sheet v10fix dibuka sebelum edit. Semua 10 sheet gerak v11, title, viewport dan motion sheet ditinjau setelah edit. Referensi Law/Jin/Steve/King/Fahkumram/Kazuya/Tekken Advance disandingkan langsung; footage YouTube tidak diputar ulang pada sesi ini. Penilaian gerak mengacu studi footage yang tersedia dan frame referensi, bukan klaim menonton video baru.

| Aspek | Hasil v11 vs Tekken asli | Verdict |
| --- | --- | --- |
| Konstruksi | Bola tangan/sendinya hilang; otot, sepatu dan bidang dada terbaca. Namun pakaian masih sederhana dan sambungan bahu kadang terlihat bertumpuk. Detail concept jauh lebih kaya. | Membaik, belum identik |
| Title/guard | Dua tinju dekat pipi/dagu, siku turun, pinggul rendah, kepala/topi tidak mendominasi. Law/Jin punya distribusi berat dan proyeksi 3D lebih alami; siku depan v11 masih bisa melebar. | Cukup, belum 100% |
| Idle | Napas memengaruhi pinggul, kepala dan guard; base tetap menapak. Tidak memiliki variasi ritme/kepribadian Law atau Steve. | Cukup |
| Jalan | Langkah pendek bergantian dengan guard, bob dan counterrotation. Pijakan belum dikunci ke lantai; dorongan telapak dan perpindahan beban masih mekanis dibanding Law/Xiaoyu. | Kurang |
| Jab | Kepalan jelas, bahu maju, tangan lain menjaga wajah. Siku masih cukup bengkok pada sebagian active frame; lintasan bukan salinan Kazuya. | Cukup, belum identik |
| Cross | Side plane/lapel bergerak dan dada menyempit saat twist; bahu/pinggul bereaksi. Putaran penuh dan dorongan tumit Steve belum tercapai; siluet masih bisa terbaca sebagai lengan dari samping kepala. | Kurang |
| Roundhouse | Chamber → horizontal; kaki tumpu menekuk lebih dalam; paha/betis berisi dan sepatu berbentuk. Pivot telapak/putaran 3D King/Fahkumram masih disederhanakan dan guard samping bisa terlalu tinggi. | Geometri cukup; belum identik |
| Launcher | Lutut tumpu rendah dan busur torso terlihat, berbeda dari tiang v10fix. Transfer tenaga naik dan posisi lengan belum sama Tekken; referensi still hanya high kick Tekken Advance, bukan launcher khusus. | Membaik, masih kurang |
| Juggle | Korban benar-benar terangkat oleh hit; spine melengkung, lengan terbuka dan kaki asimetris. Follow-through/kelemasan masih dibatasi solver; belum lintasan tubuh Tekken. | Kurang |
| Reaksi kena | Kepala dan spine ikut recoil, guard membuka. Respons masih generik, belum spesifik lokasi dan jenis hit Tekken. | Cukup |
| KO | Horizontal utuh, kaki tidak lagi kursi lipat tegak. Lengan masih terlalu tertekuk/serempak; belum menggantung lemas sempurna atau jatuh telentang natural. Tidak tersedia still KO Tekken khusus pada set referensi. | Kurang; tidak diklaim selesai |
| Game feel | String, hitstop, sparks, damage dan Critical Art tetap bekerja; tidak diubah. | Elemen cukup; bukan bukti feel 100% Tekken |

## Bukti

- `shots/rey-before-after-v11.png`: screenshot penolakan Rey dan title baru pada skala tampilan sama.
- `shots/compare-title-v11.png`, `shots/compare-{stance-titan,stance-ronin,idle,walk,jab,cross,roundhouse,launcher,juggle,ko}-v11.png`: build berdampingan referensi asli.
- `shots/title-{1024,512,390}-v11.png`; atlas kedua fighter semua pose pada ketiga ukuran; `shots/viewport-review-v11.png`.
- Produksi tanpa injeksi: `shots/live-title-1024x576-v11.png`, `shots/live-title-512x288-v11.png`, `shots/live-title-844x390-v11.png`, `shots/live-title-720x1600-v11.png` serta `live-guard-*` untuk 1024/512/844. Ukuran terakhir mencocokkan dimensi portrait screenshot Rey, tetapi coarse-pointer portrait menampilkan kartu “Rotate your phone”, bukan title (perilaku lama). Pembanding title Rey memakai crop game screenshot asli; landscape diuji terpisah 844×390.
- `shots/motion-review-v11.png`: 60 fase walk/jab/cross/launcher/roundhouse kedua fighter.
- `shots/fight-v11.mp4`: 900 frame 1280×720/60 Hz, actual hitstop/timescale. `shots/film-review-v11.png` dan `shots/fight-{string,juggle,critical,ko}-v11.png`.

Atlas adalah staging lokal untuk inspeksi, bukan permainan manusia: fixture disuntikkan ke response QA saja, korban launcher diset airborne untuk komposisi; juggle menggunakan hit asli. Film memakai combat sungguhan dengan HP/meter awal diset dan banner disembunyikan; membuktikan kombo ≥3, launch/juggle, Critical Art dan damage fatal/round result. Frame fatal masih airborne di belakang modal: bukan bukti jatuh KO lemas. Film dibaca sebagai frame, tidak ditonton pada kecepatan asli; audio tidak didengar. Tidak ada playtest perangkat HP fisik pada sesi ini.

## Verifikasi teknis

- `node --check game.js`, `git diff --check`: PASS.
- `qa/v11-probes.cjs`: 4.040 pose, 32.320 bone, 1.944 rendered frame, 75.300 assertion, 0 page error. Panjang tulang tetap; rentang flex lutut 21,50–159,61°. Negative control lutut sengaja lurus ditolak (exit nonzero, `qa/v11-negative-results.txt`). Nilai ini tidak membuktikan kealamian visual.
- `qa/v8-tekken.cjs`: 78 pemeriksaan combat + keyboard low/dash/backdash PASS; receipt `qa/v11-combat-results.txt`.
- 144 atlas capture + 60 phase sample, 0 page error; gate menolak gambar hitam dan memeriksa hash, versi rig serta state pose.
- `qa/v11-live.cjs`: source produksi tanpa modifikasi, menu asli → training → gerak keyboard → jab damage 32, di 1024×576, 512×288, 844×390. Perpindahan 110,67 unit/24 frame; cross sentuh damage 96 di 844×390. 0 page error/failed request, SHA served = disk. Portrait 720×1600 hanya cek kartu rotasi/layout; title ada pada state game di belakang kartu. Ini emulasi desktop Chromium, bukan jaminan HP fisik/FPS/suara.
- Belum benchmark performa baru atau pengujian seluruh mode: kode di luar rig/painter identik; pemeriksaan difokuskan pada lingkup perubahan.

## Deployment

GitHub Pages dari `origin/main` path `/`, URL https://renaldirenaldi.github.io/food-truck-fury/ . Implementasi commit `4400ddc` sudah dipush; build Pages berstatus success. HTTP 200 dan `cmp` menyatakan source publik identik byte-for-byte dengan lokal, SHA-256 `ad8d3e88cd4491102383ec22c284daed8cd027467aeeb01570c30c665ad60f31`. Receipt: `qa/v11-pages-results.json`. Smoke remote dicatat terpisah di `qa/v11-pages-live-results.json`; percobaan proxy awal gagal `ERR_TUNNEL_CONNECTION_FAILED`, koneksi langsung juga gagal `ERR_SSL_PROTOCOL_ERROR`. Jadi smoke browser remote BELUM terverifikasi; tidak diklaim PASS. Curl berhasil membaca index dan game.js publik, keduanya identik dengan lokal. Pemeriksaan 0 page error/playable berlaku untuk produksi lokal dengan byte game.js yang sama. Tidak ada deploy atau submit OpenGame.
