# Food-Truck Fury — Tekken v8

Status: seluruh suite penerimaan PASS; sudah dipush dan Pages terverifikasi HTTP 200. Commit release/bukti: `aee8284`; commit setelahnya hanya receipt deploy/laporan. Kode gameplay terverifikasi: `f169547` (guard P2 release), `9ccaa1e` (di atas WIP `5fc2d0d`, `7f51102`, `b1f5668`, dan perbaikan resume `f52a17b`, `4623898`, `18c2561`). Preview: https://renaldirenaldi.github.io/food-truck-fury/ . Tidak ada submit OpenGame.

## Perubahan konkret

1. **Empat anggota tubuh.** 1/J/`1 JAB` = tangan kiri; 2/K/`2 CROSS` = tangan kanan; 3/L/`3 LAUNCH` = kaki kiri naik; 4/Shift+L/`4 KICK` = kaki kanan roundhouse, biaya satu bar. P2: Num1/Num2/Num3/Num7. H/THROW/Num5 tetap grapple satu tombol demi HP. Semua sembilan aksi termasuk jump, block, dash, ULT tetap tersedia. Serangan memakai sendi siku/lutut dan tiga fase startup–active–recovery; anggota tubuh lain tetap guard.
2. **String dan juggle.** Buffer 1,2 menerima cross selama enam frame awal recovery jab. Rute Cara Main yang diuji melalui keyboard: Titan `1,2 → 3 → 1,1,2 finisher`; Ronin `1,1,2 → 3 → 4 finisher`. Launcher memberi kecepatan naik + drift, korban berputar dengan kaki terpisah dan lengan lepas. Hit udara lebih cepat dan mengangkat kembali; cross/4 atau batas lima kontak udara menjadi ender. Pukulan udara membidik torso korban. Landing mengakhiri combo gameplay, tetapi label hasil bertahan 30f. Escape 0,6 detik mulai hit keenam dan scaling ×0,9 mulai hit kelima dipertahankan.
3. **High/Mid/Low.** 1 high: jongkok menghindar tanpa damage/blockstun. 2/3/4 mid: crouch guard kalah, stand guard menahan. S+1 atau joystick bawah+1 = kaki kiri menyapu low; hanya crouch guard menahan. Back = stand guard; S = crouch guard. P2 arah mundur juga stand guard, ↓ crouch guard; tombol sentuh BLOCK berdiri, joystick turun+BLOCK jongkok. Throw unblockable. AI membaca level dari observasi dengan delay, bukan selalu jongkok.
4. **Punish.** Heavy/launcher/roundhouse yang diblock menambah recovery 18f. Penyerang ditandai garis berkedip selama celah. AI dalam jangkauan memakai jab untuk menghukum dan tidak memash saat serangannya sendiri blocked. `PUNISH COUNTER!` tetap memakai bonus punish 20% yang sudah ada.
5. **Gaya.** Titan lebih lebar/berat, jab dan cross pulih lebih lambat, wind-up tangan kanan lebih jauh dengan wajan, hopkick kiri. Ronin lebih ramping, recovery lebih cepat, rising kick dan siluet spin/afterimage kaki kanan. Perbedaan ini tetap ilustrasi prosedural bergaya kartun, bukan rig Tekken.
6. **Benturan, Rage, Heat.** Jab/low hit-stop 3/4f; cross/4 6f; launcher 7f; counter/punish minimum 7f. Bintang putih/kuning di kontak 8f, serpihan kontak 6–10f; efek tetap digambar selama freeze. Jab tidak mengguncang kamera; heavy 3px, launcher 5px. Super mempertahankan flash, zoom, slow-mo dan final impact; HP <30% menjadi Critical/Rage Art dengan pengali critical lama 1,25. Meter diberi label HEAT: EX memberi aura/cancel ofensif 1,2 detik, selesai Super memberi dua detik. Tidak ada meter baru. Cue WebAudio sintetis tetap digunakan; ini bukan rekaman suara manusia “Ha!”.
7. **Movement.** Double-tap maju/mundur benar-benar membedakan dash/backdash untuk P1 dan P2. Dash 3f antisipasi, 8f luncur, 3f recovery; backdash 3+10+3f. Jejak kaki pada frame 4–8. Langkah terikat jarak tempuh kedua fighter, guard terangkat dan debu menapak; idle bernapas 54f/siklus dengan kaki tetap. Lompat ada prep 3f, busur gravitasi, lutut naik, kaki turun, landing squash 120ms. Bayangan tetap di tanah saat melayang. Korban landing telentang, bounce sekitar 4f dan down 18f. AI menyelingi rangkaian serangan dengan backdash, bukan menyerang terus tanpa jeda. Timer sekarang 99 detik.

**Layout sentuh.** Pada emulasi landscape 844×390, canvas berakhir di x=654, bank 3×3 mulai x=658; sembilan tombol 56×56 terpisah dari arena. ULT selalu terlihat. Joystick diperkecil di kiri bawah. Dummy training menjadi satu toggle siklik IDLE/CROUCH/JUMP/BLOCK dan RESET di atas; tidak ada baris JUMP/BLOCK tambahan. Pill ULT READY kedua fighter terlihat utuh. Menu judul tidak ikut dipersempit oleh bank pertarungan, sehingga tap 2 PLAYERS kembali tepat.

**Portrait.** Overlay gelap berjudul FOOD-TRUCK FURY, ikon SVG telepon besar beranimasi putar (tanpa emoji), instruksi mengikuti enam bahasa, termasuk “Putar HP kamu”; reduced motion mematikan animasi.

## Angka yang berubah dan yang dipertahankan

Damage dasar, HP, ×8, scaling combo, koin, dan meter dasar dipertahankan. Tuning baru mengikuti prioritas studi 2D:

| Gerakan | Titan | Ronin |
| --- | --- | --- |
| Jab | 3+2+7 = 12f | 3+2+5 = 10f |
| Cross | 5+3+8 = 16f | 5+3+6 = 14f |
| Low kick | 5+2+8 = 15f | 15f |
| Launcher | 8+4+14 = 26f | 8+4+12 = 24f |
| Roundhouse | 7+4+11 = 22f | 22f |
| Hit juggle | 3+2+6 = 11f | 11f |

Recovery blocked bertambah 18f. Launcher awal vy=1700, gravitasi 4830; base float diuji 30–45f tanpa memasukkan hit-stop. Jump vy=1600 setelah prep. Stun combo lama 24f ringan / 40f heavy tetap panjang supaya rute hit-confirm tidak putus. Knockback awal string sengaja kecil (8 unit kecepatan) agar 1,2 bisa tersambung; ender/escape mendorong besar. Timer 60→99; fixture QA lama disesuaikan untuk kontrak timer dan launcher baru, bukan dilonggarkan agar serangan yang gagal dianggap berhasil.

## QA dan bukti

Runner berurutan `node qa/v8-runner.cjs`, hasil utama `qa/v8-checks.txt`, status per langkah `qa/v8-run-status.json`. Runner menjalankan syntax, seluruh `node qa/v7-suite.cjs`, bare `v7-performance`, kontrol negatif timing, `v8-tekken`, capture dan encode video: semuanya PASS. Video H.264 1024×576, 240 frame, 4,000 detik terverifikasi ffprobe. Sesudah perbaikan guard release P2, v7-gameplay diulang dan PASS (0 page error). Setelah review akhir, kartu select diperbarui dari nama jurus v1 menjadi notasi 1/2/3/4 dan timer fixture film dibuat finite 99; ini perubahan teks/capture saja. Log v7 historis dipertahankan; run percobaan resume disimpan di `qa/v8-resume-first-run.txt`. Seluruh 17 suite v7 PASS: input-check, v7-gameplay, browser-check, mode-check, menu-storage, review-check, local-touch, v6-ui-check, audio-performance, v4-crowd-audio, v4-audio-diagnostic, played-matches, local-match, final-captures, v4-captures, v4-previews, visual-previews. Probe v8: 78 cek + input low/dash/backdash/P2 guard/release PASS; kontrol negatif timing sengaja gagal lalu kode asli PASS. Syntax semua file JS/CJS yang berubah PASS. Semua run penerimaan yang memasang page-error collector mencatat 0 page error. Median FPS dua sampel: 1024=59,88/59,88; 512=59,88/59,88; 390=59,88/59,88 (1920 juga 59,88/59,88). p95 frame-time masing-masing 1024=16,7/16,8ms; 512=16,7/16,8ms; 390=16,8/16,8ms. 1920 memiliki tail 50/33,3ms meskipun median lolos. Sumber ukur rAF dengan delta frame engine dicatat, bukan klaim setiap frame dipresentasikan sempurna.

Run resume awal menemukan input-check/v7-gameplay/local-touch gagal dari sesi terputus. Perbaikan jalur launcher, cancel Super, akuntansi EX, dan layout menu diuji ulang. Run pertama bersamaan capture gagal browser approach berbasis wall-clock dan hitungan ketukan audio, lalu terhenti bersama proses server berumur terbatas; hasil itu tidak dipakai sebagai penerimaan. Approach browser sekarang menunggu jarak fighter yang benar, bukan mengira durasi tombol menjamin sudah dekat. Runner dan server final dijalankan terpisah dari umur satu panggilan terminal.

Screenshot `shots/*-v8.png`: kedua fighter untuk jab/cross/launcher/roundhouse/low/block/juggle pada 1024, 512, dan 390px; arena, select, touch 844×390, portrait EN/ID. Video `shots/fight-v8.mp4`: empat detik/240 frame/60fps, take terarah pada game clock, bukan bukti manusia bermain dan tidak menyertakan track audio.

## Penilaian visual dan batas yang jujur

Sudah saya buka sendiri: jab Titan menunjukkan lengan kiri panjang dengan kaki menapak; cross Ronin sekarang ke depan, bukan miring ke bawah; roundhouse Titan menunjukkan kaki kanan horizontal dan kaki tumpu jelas; low 390px menyapu dekat lantai; launcher menunjukkan kaki kiri naik dan korban terpelintir; juggle Ronin menampilkan Titan horizontal/miring dengan kaki terpisah dan combo damage bertambah. Pada touch 844×390 kedua badan idle terbaca utuh dan bank serangan berada di luar canvas. Portrait ID menampilkan teks dan ikon utuh.

Belum setara Tekken penuh dan tidak semua target studi tercapai:

- Spin Ronin memakai penyempitan/pelebaran siluet dan echo kaki; belum ada gambar punggung 3–4f atau rotasi anatomi 360° penuh. Titan/Ronin tetap berbagi struktur gambar dasar.
- Tidak ada tombol/jurus khusus knee 16–18f, hook 16–18f atau uppercut 20–24f; jab ketiga hanya variasi naik. Salto Law dengan tangan menapak tidak dibuat; launcher kami tetap tendangan naik sesuai pemetaan 3.
- Stand guard dan crouch berubah langsung; belum blend pose masuk 2f / 3–4f. Squash landing tetap 120ms sesuai brief utama, sedikit lebih lama daripada 4–6f target 2D.
- Flinch visual dan crumple counter ada, tetapi stun gameplay tetap 24/40f, tidak mengikuti 6–10/12–16f. Knockback awal combo juga lebih kecil daripada target persentase layar untuk menjaga rute dan angka damage lama.
- Reach/hurtbox tetap jarak 2D yang sederhana; kaki/tangan bukan collider per segmen. Pukulan juggle kini membidik torso, tetapi senjata/apron dan korban tinggi kadang bertumpuk dengan HUD. Juggle panjang dibatasi, tidak ada Tornado/wall splat/sidestep. Corner push menggantikan dinding 3D.
- Heat adalah adaptasi aura + cancel pada meter lama; bukan Heat 10 detik sekali per ronde. Suara “teriakan” hanya warna sintesis cue, belum voice manusia. Tidak ada orang yang mendengarkan hasil sesi ini; cek audio adalah sinyal dan clock.
- Median FPS adalah Chromium headless desktop/emulasi; tidak membuktikan FPS atau kestabilan pada HP fisik. Video dibaca melalui frame, bukan ditonton realtime dengan telinga. Durasi ronde efektif 30–45 detik adalah target pacing, bukan hasil pengukuran manusia yang dijamin.

Referensi yang dipakai: TEKKEN-ANALYSIS.md, TEKKEN-VIDEO-STUDY.md, TEKKEN-2D-STUDY.md dan ketiga gambar ref-16/17/18 dibuka langsung. Riset video koordinator dipakai sebagai studi; saya tidak mengklaim menonton ulang video YouTube penuh. Review independen atas source/still menemukan guard P2, arah backdash P2 dan kontak juggle; semuanya ditindaklanjuti.

## Receipt deploy

`git push origin main` berhasil (`ed474e8..aee8284`). Pages index dan game.js HTTP 200; sesudah rebuild, SHA-256 game.js remote cocok byte-for-byte dengan lokal: `0466d5d6c8c7bba59ddf5875cc5ef368dfd94a1a0c18d78d2290ee65aa240b90`. Verifikasi 8 Des 2026 UTC. Tree bersih sesudah commit receipt dan push.
