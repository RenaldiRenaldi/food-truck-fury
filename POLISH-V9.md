# Food-Truck Fury — Polish v9

Preview GitHub Pages: https://renaldirenaldi.github.io/food-truck-fury/ . OpenGame, owner.json, dan struktur repo tidak diubah.

## Perubahan 1–5

1. **Gerakan.** Pose memakai easing startup/extension/recovery, blend dari pose sebelumnya pada dua frame awal, serta follow-through dua frame untuk heavy tanpa menambah total frame v8. Stand guard masuk/keluar 2f; crouch 4f. Napas hanya menggerakkan dada/bahu; telapak idle tetap. Langkah, dash/backdash, jejak kaki, prep/parabola jump, landing squash, juggle horizontal, bounce dan down dipertahankan. Reaksi hit, crumple, throw serta menang/kalah disesuaikan ke rig baru. Knee 5+3+9=17f, uppercut 7+4+11=22f dengan launch ringan vy=1250 (launcher lama 1700). Keyboard **I knee / O uppercut / U tetap ultimate**. Sentuh tahan **BLOCK+3 knee / BLOCK+2 uppercut**; sembilan tombol utama tetap. Tidak menambahkan hook khusus.
2. **Badan.** Rig dua tulang dengan panjang tetap: lengan 63+61, kaki 86+85 unit. Target tangan/kaki di luar jangkauan diproyeksikan ke jangkauan rig sebelum siku/lutut diselesaikan. Kepala diperkecil, torso Titan dipersempit, paha/betis dipanjangkan, leher dipertahankan, lengan bawah berwarna kulit. Crouch menurunkan panggul dan melipat kaki tanpa memampatkan seluruh manusia. Knee digambar di depan apron agar lutut terlihat. Titan lebih lebar/besar; Ronin ramping. Ini ilustrasi prosedural 2D, bukan model/animasi Tekken 3D.
3. **Sentuh.** Kolom kanan 190px dihapus: canvas memenuhi layar dan arena terlihat di balik kontrol. Isi tombol alpha 0,035, garis terang, glow ringan, label dengan text shadow; press alpha 0,12 + scale 1,07. Joystick alpha 0,025. ULT selalu ada. Di lebar ≤700px tombol 40px dalam 5 kolom ×2 baris agar lebih jauh dari badan; pada ukuran lebih besar 56px 3×3. Pill READY dipindah ke strip HUD y137–160 di sentuh, meter bawah yang bertabrakan dengan tombol tidak digandakan (HEAT atas tetap). Dummy tetap satu toggle.
4. **Critical Art.** HP <30% memakai intro zoom sampai 1,44 yang berfokus ke penyerang, title tengah singkat lalu header, flash lebih terang, api berlapis memenuhi area kontak, aura dan jejak sepanjang jalur. Titan memakai wajan membara yang membesar; Ronin memakai pusaran mie berapi. Impact mengatur slow-mo dan shake; finisher Critical 28f hit-stop, scale 0,22, shake 22. Gerakan pukulan mengikuti waktu tiap hit. Efek/partikel memakai clock render sehingga tetap bergerak saat aktor hit-stop. Super HP ≥30% mempertahankan presentasi sebelumnya. Cue impact ditambah sub-bass dan formant sintesis; bukan rekaman teriakan manusia.
5. **Nit v8.** Capture roundhouse langsung mengunci ageF=startup+1, bukan menunggu wall-clock dan berakhir kembali idle. Timer dipersempit dan ROUND dipindah ke y151, sehingga angka HP tidak lagi tertutup pelat tengah pada 390px.

## Verifikasi dan bukti

Runner: `node qa/v9-runner.cjs`. Status dan log akhir: `qa/v9-run-status.json`, `qa/v9-checks.txt`. Runner menjalankan seluruh 17 suite v7, timing bare v7, kontrol negatif timing v8, 78 probe combat v8, probe v9, capture v9, kontrol negatif gambar hitam, dan encode video.

Probe v9: koneksi/timing knee dan uppercut kedua fighter; input I/O; U Critical kedua fighter; sembilan aksi sentuh pada 390/512/1024; multitouch BLOCK+2/3 dan touchCancel; CSS alpha/bentuk bulat/full arena. Sweep seluruh frame jurus memeriksa panjang tulang yang benar-benar dikirim renderer dan finite coordinate. Pemeriksaan matematis ini tidak membuktikan semua pose artistik sempurna.

Screenshot: `shots/{titan,ronin}-{jab,cross,launcher,roundhouse,low,block,juggle,knee,uppercut,ultimate,ultimate-intro,idle,walk,jump,dash,hurt,down,win,lose,throw}-{1024,512,390}-v9.png`; arena tiga ukuran, select, touch tiga ukuran dan 844×390 (jalur Rey), portrait EN/ID. Video `shots/fight-v9.mp4`: take terarah dengan game clock, H.264 60fps, string/launcher/juggle/Critical Art, bukan rekaman manusia bermain; tidak ada track audio.

## Penilaian jujur

Semua referensi gambar Rey, ref-00, ref-16/17/18 dibuka langsung. Tiga studi Tekken dan laporan v8 dipakai untuk timing, anggota tubuh, hit-level, guard, juggle, dan keterbacaan. Review independen memeriksa live 844×390 serta still; temuannya (knee tertutup apron, counter menimpa judul ultimate, banner menutupi capture juggle) ditindaklanjuti. Capture awal hitam/timeout ditolak; gate gambar kosong ditambahkan.

Belum sempurna: sendi dan silhouette masih gambar 2D sederhana; tidak ada punggung/rotasi spin 360°, hook khusus, sidestep, wall-splat, atau rig tangan/jari detail. Jangkauan/hurtbox gameplay tetap jarak 2D, bukan collider tiap tulang; pose pukulan udara diproyeksikan ke jangkauan anatomis, sehingga kontak visual tidak selalu persis mengikuti pusat hurtbox. Timing stun 24/40f, damage ×8, scaling, escape 0,6s, AI observasi tertunda, serta rute kombo lama dipertahankan. Tombol transparan tetap dapat overlap fighter ketika bertarung di tepi kanan; pada 390px lebar label dan target 40px lebih kecil daripada HP landscape Rey 844×390. Uppercut/topi dapat overlap kontrol training di bagian atas saat tangan diangkat; juggle yang tinggi dapat memotong kepala/lengan korban di batas atas/HUD. Median FPS emulasi desktop tidak membuktikan HP fisik; belum ada orang mendengarkan audio atau menilai feel dari perangkat Rey. Tidak mengklaim gerakan/anatomi sempurna atau setara Tekken.

## Hasil final

`qa/v9-run-status.json`: **complete=true, 13 langkah PASS**. Seluruh 17 suite v7 PASS, 78 cek combat v8 PASS, kontrol negatif timing gagal sebagaimana diharapkan lalu kode asli PASS, 41 probe v9 PASS. Sweep rig mencatat **7242 cek** (termasuk tulang renderer yang dipakai pada tiap frame), 0 page error. Setelah koreksi fixture throw/win/lose dan posisi pill sentuh, probe v9 dan seluruh still diulang, lalu gate **134 screenshot PASS**; gambar hitam sintetis sengaja ditolak. Hasil koreksi akhir dicatat di `qa/v9-final-results.json`.

| Lebar | Median FPS sampel 1 / 2 | p95 frame-time sampel 1 / 2 |
| --- | --- | --- |
| 1024 | 59.88 / 59.88 | 33.3 / 16.8 ms |
| 512 | 59.88 / 59.88 | 16.8 / 16.8 ms |
| 390 | 59.88 / 59.88 | 16.8 / 33.3 ms |
| 1920 | 59.88 / 59.88 | 66.7 / 50.0 ms |

Tail masih terlihat terutama 1920px; median lulus tidak berarti setiap frame sempurna. Pengukuran menggunakan Chromium headless desktop, frame engine/rAF, tanpa capture berjalan bersamaan.

Video diverifikasi ffprobe: H.264, 1024×576, 60/1 fps, 720 frame, 12,000 detik. Log state film membuktikan combo ≥3, korban launched, dan Critical aktif. Beberapa frame video dibuka sebagai contact sheet, bukan penilaian dengan telinga.

Review independen akhir pada capture yang sudah dikoreksi: pill tidak lagi menutupi wajah/HP pada 390/512/1024; win/lose terlihat tanpa modal dan throw terbedakan dari launcher. Tidak ditemukan sendi mustahil pada still yang dibuka. Low tetap bent-leg crouching sweep, bukan kaki lurus penuh. Reviewer tidak mengesahkan seluruh frame antara atau gerak/audio HP fisik.

Smoke tambahan pada kode served tanpa intercept/fixture: cold load → T → Enter → Enter → gerak D → jab J, empat viewport 1024×576, 512×288, 390×219, dan sentuh844×390 PASS, 0 page error; bukti `shots/live-*-v9.png` dan `qa/v9-live-results.json`.

## Preview Pages terverifikasi

Implementasi commit `67e562aae5e00c949e2046dc7cf1b4c577ee84a3` sudah didorong ke `origin/main`; build GitHub Pages berstatus **built**, tanpa error. Pada 2026-12-08 17:41:18 UTC, `index.html` dan `game.js` publik sama-sama HTTP **200**. SHA-256 `game.js` remote cocok byte-for-byte dengan lokal: `73fe8f4152310b42c3dc6b5664cc1d0df0913f4c51a879eae7ffa19ae0afc65f`. Bukti mesin: `qa/v9-pages-results.json`. Commit laporan berikutnya hanya menambahkan receipt ini; kode game tetap sama. Tidak ada tindakan deploy/submit OpenGame.
