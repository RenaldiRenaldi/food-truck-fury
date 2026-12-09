# FIX v10 — pose pass, title/select, roundhouse

Base: `137967b`. Source `game.js` SHA256: `6895eb7db75491d65f881d74d92f8c67f4204834e2402c10aece55bad2612592`.
Perubahan yang tersimpan dari sesi sebelum restart dipertahankan sesuai instruksi RESUME. Tidak ada deploy/submit dan tidak ada perubahan PRISMFALL.

## Verdict keseluruhan

**Belum lolos seluruh bar visual Rey.** Bukti siap ditinjau, tetapi jangan menyebut pass ini penutupan semua cacat. Postur dasar dan roundhouse jauh lebih terbaca; jalan, coil pukulan, tenaga launcher, serta kelemasan KO masih di bawah referensi. QA teknis hijau bukan pengganti penilaian ini. Rig v10 dipertahankan; perubahan hanya pose, solusi jangkauan, urutan gambar dan pemilihan actor menu. Frame data, damage ×8, scaling, input, mode, i18n, audio, logika ultimate dan tombol transparan tidak diubah.

## Perubahan dan verdict per cacat

### 2.1 Stance — SUDAH TERATASI untuk masalah utama

BodyY Titan/Ronin `40/34 → -22/-16`, lean `.37/.31 → .25/.22`, curve `-.04`. Target tangan Titan `[[100,-238],[-12,-249]]`, Ronin `[[96,-240],[-14,-250]]`; pole siku dibedakan. Target kaki Titan `[[68,-8],[-44,-8]]`, Ronin `[[58,-8],[-38,-8]]`. Batas reach kaki `140 → 168` pada panjang tulang tetap `86+85`: kaki sekarang mencapai lantai tanpa memaksa jongkok berlebihan.

Kedua sheet stance menunjukkan dua tangan terpisah, wajah terbuka dan kedua sepatu menapak. Torso lebih terbuka. Bentuk lengan tetap geometris sesuai renderer v10, belum memiliki keluwesan anatomi Law/Jin. Topi Titan terbaca pada title, tetapi HUD training dapat menimpa puncaknya pada crop gameplay; itu bukan guard yang menutupi kepala.

### 2.2 Jalan — MASIH KURANG

Amplitudo stride `30 → 38`, shift pinggul `7 → 18`, bob `8 → 11`, lean tambahan `.08`; sway hip/chest `.16/.13`. Kaki bergantian terangkat hanya saat moving, sedangkan stance kembali menapak. Siluet menunjukkan langkah lebih panjang dan perpindahan pinggul lebih jelas. Dibanding Law/Xiaoyu, dorongan kaki belakang dan follow-through torso masih mekanis. Tidak mengklaim cadence sudah setara Tekken dari satu still.

### 2.3 Jab/cross — MASIH KURANG

Coil hip/chest diperbesar menjadi `.64/.52` saat load dan `.82/.88` saat extension, shift `17*ext-12*load`, curve load `-.12`. Bahu pemukul maju 12 dan naik 8; target extension relatif bahu `[119,-8]`. Tangan lain tetap guard dan recovery mengikuti frame data yang sama.

Jab kini memanjang lebih wajar dan cross berasal dari bahu yang maju/naik. Dibanding Kazuya/Steve, rotasi bahu masih kurang terbaca pada torso bersegmen; cross belum memberi rasa putaran pinggul yang kuat. Sudut siku membaik, tetapi karakter tetap angular.

### 2.4 Launcher — MASIH KURANG

Load tambahan `bodyY +=35*load-14*ext`, curve belakang `-.40*ext`, lean `-.14*ext`; hip/chest counterrotation dan kedua tangan menyeimbangkan drive. Lutut load lebih dalam lalu tubuh naik; korban benar-benar launched oleh logika hit di film.

Sheet baru menunjukkan arch dan ayunan lengan, tetapi pose tumpu active masih terlalu panjang/tegak untuk menjual ledakan seluruh badan. Referensi sheet adalah high kick Tekken Advance, bukan contoh launcher khusus; kesamaan tidak boleh dibesar-besarkan.

### 2.5 Juggle/KO — MASIH KURANG, terutama KO

Juggle curve `-.49 → -.86`, lean `-.27`, target kaki lebih dekat ke pelvis; tangan lebih terlipat. KO curve `-.40`, lean `.12`, kaki `[[80,-20],[-5,-30]]`, tangan `[[70,-185],[-30,-205]]`; translasi render down `-35 → -75` agar tubuh utuh terlihat.

Juggle lebih meringkuk dan seluruh siluet dapat ditinjau. KO horizontal dan tidak terpotong, tetapi kaki masih tampak tertekuk kaku dan lengan belum lemas alami. **Cacat ini belum selesai.** Set referensi tidak menyediakan foto KO; sheet secara eksplisit memakai airborne reaction, sehingga bukan bukti kesesuaian pose KO.

## Tambahan B — title/select dan postur dasar

Penyebab yang ditemukan: title v10 sudah memakai demo actor tanpa action, bukan terbukti membeku pada walk phase. Jongkok ekstrem serta cap reach 140 membuat kaki tampak terangkat/salah pasang. Select juga dapat menggambar combat actor tersisa karena cabang world lama berlaku pada semua layar selain title.

Sekarang hanya fight/pause/roundResult menggambar actor combat. Actor showcase di title/select secara eksplisit reset moving/walkPhase/action/super/stun/crouch/guard/jump/down/launched, memakai grounded guard. Cache idle membedakan showcase. Bernapas tetap hidup; tidak ada langkah di menu.

| Layar | Verdict dari screenshot baru 1024/512/390 |
| --- | --- |
| Title | Masalah utama teratasi: kedua sepatu menapak, guard terpisah, torso terbuka. Compare-title memuat screenshot penolakan Rey dan Law/Jin. |
| Select | Pose fighter menapak dan guard; UI kecil pada 512/390 masih padat, bukan klaim perbaikan UI. |
| Idle | Kedua kaki tetap di y=-8 sepanjang probe diam, tidak ada kaki terangkat tanpa gerakan. |
| Stance | Guard aktif, lutut ke depan, base staggered; lengan masih bergaya geometris. |
| Jalan | Angkatan kaki beralasan di swing; follow-through masih kurang natural. |

## Tambahan C — roundhouse kedua fighter

Chamber ditekuk sebelum extension. Hip yaw `-.40-.32*load+1.08*ext`, chest `.64-.12*load+.36*ext`, lean maju tambahan `.16*ext`; kedua tangan tetap target guard wajah. Kaki tumpu menekuk; kaki tendang active ditargetkan ke `hip+[168,0]`, sehingga hampir lurus horizontal (flex sekitar 21.50°, bukan hyperextension). Extension pose mencapai penuh pada frame active pertama; startup/active/recovery hitbox tidak berubah. Urutan gambar kaki disesuaikan agar tungkai tendang utuh terbaca.

**Verdict: cacat kaki keseleo/torso jatuh ke belakang/lengan terlempar teratasi.** Sheet 2×2 memperlihatkan Titan dan Ronin bersama Fahkumram kick-02 dan King kick-03. Tendangan kini terbaca horizontal, torso mengikuti dan guard naik. Pivot masih representasi 2D yang lebih sederhana dari King; bukan klaim anatomi identik. Chamber tersedia terpisah untuk kedua fighter di ketiga viewport.

## Review seluruh 10 sheet baru

Semua file `shots/compare-*-v10fix.png` berikut dibuka dan dinilai, termasuk sheet title tambahan:

| Sheet | Hasil |
| --- | --- |
| stance-titan | Guard/kaki membaik; topi gameplay dekat HUD. |
| stance-ronin | Tidak lagi jongkok membungkuk ekstrem; dua tangan jelas. |
| idle | Guard dan kontak kaki stabil; bentuk masih geometris. |
| walk | Stride/shift lebih jelas; follow-through kurang. |
| jab | Extension lebih wajar; coil torso kurang. |
| cross | Bahu maju dan tangan lain guard; putaran belum kuat. |
| roundhouse | Horizontal, guard, forward lean; masalah utama teratasi. |
| launcher | Arch terlihat; tenaga/support masih kurang. |
| juggle | Lebih curl; tetap agak canggung. |
| ko | Utuh/horizontal; masih kaku, gagal kelemasan natural. |

`shots/viewport-review-v10fix.png` juga dibuka untuk menilai title/select dan pose di 1024/512/390. Screenshot penuh kedua fighter tersedia untuk setiap pose, bukan hanya fighter pada sheet pembanding.

## Metode bukti dan batasnya

Atlas memakai source yang sama dengan hash di atas: 132 pose/arena/touch (21 pose × 2 fighter × 3 ukuran, + 3 arena + 3 touch), 6 title/select, dan 6 chamber roundhouse = 144 capture; fixture hanya disuntikkan pada respons browser QA, tidak ada hook baru pada bundle publik. Stills adalah pose yang diatur untuk inspeksi, bukan bukti permainan manusia. Juggle dibuat dengan hit launcher sungguhan lalu tinggi subject dibatasi 70 hanya untuk framing atlas. Launcher still mengatur korban airborne untuk komposisi; film membuktikan launch melalui hit sungguhan.

Film `shots/fight-v10fix.mp4`: 900 frame, 1280×720, 60 fps, langkah clock tetap 1/60, render-surface canvas readback; string, launch/juggle, Critical Art dan KO berasal dari fungsi combat. Staging lokal dua pemain, HP awal/meter diatur, banner sementara disembunyikan. Ini bukti pose/combat deterministik, bukan rekaman manusia real-time atau bukti audio. Bukti real menu/input memakai source tanpa injeksi terpisah pada cold smoke. Benchmark viewport Chromium pada host ini, bukan jaminan FPS HP fisik.

## Hasil verifikasi final

Runner final dijalankan ulang setelah koreksi metode clock tes audio. Percobaan awal tersimpan di `qa/v10fix-first-attempt.txt`, `qa/v10fix-first-v7-attempt.txt` dan `qa/v10fix-first-run-status.json`: v4-crowd-audio gagal karena 8 detik wall clock hanya memajukan AudioContext 6,4 detik (59 langkah). `qa/v4-crowd-audio.cjs` kini menunggu 8 detik **audio clock** dengan batas wall clock 30 detik. Semua threshold lama tetap: ≥64 langkah, gap <.11s, 148 BPM, level/mute/duck. Runner akhir: **17/17 suite v7 PASS**, v8 negative timing + 78 probe PASS, 41 probe v9 PASS, rig negative control + 75.300 assertion PASS; 4.040 pose, 32.320 bone, 1.944 frame, 0 page error. Cold smoke 1024/512/390/844 PASS (0 page error/failed request), live hash cocok. Median FPS tiap viewport 59,88; p95 frame interval / FPS: 1024 16,8ms / 59,52; 512 50ms / 20; 390 33,3ms / 30,03; 844 50ms / 20. Jadi median gate lolos, tetapi tail pada 512/844 berat. Pengukuran Chromium headless host, bukan perangkat fisik. Film/capture hash cocok dengan source. Tidak ada perubahan kode audio game.

Tambahan inspeksi fase: `qa/v10fix-motion.cjs` menghasilkan 60 sampel finite-frame kedua fighter (6 fase × walk/jab/cross/launcher/roundhouse) dengan 0 page error; sheet `shots/motion-review-v10fix.png` dibuka. Pergantian kaki, coil/load dan chamber terlihat, tetapi ini sampel fase terpisah, bukan film gerakan kontinu. Verdict kekakuan walk/coil/launcher tetap berlaku. Skrip menolak indeks frame non-finite setelah kesalahan pertama pada generator ditemukan saat membuka sheet; bukti final digenerasi ulang.

Percobaan kedua: audio PASS, 16/17 suite v7 PASS; `mode-check` membaca dummy block setelah jeda wall clock 1,2s sebelum blocking aktif. Uji standalone sesudahnya PASS. Tes tersebut sekarang menunggu kondisi fight/training dan blocking untuk dummy block (timeout 15s), tanpa mengubah assertion/mode game. Log kegagalan kedua dipertahankan dalam `qa/v10fix-second-*`. Runner lengkap diulang setelah perubahan tes ini.

## Preview Pages terverifikasi (koordinator)

Implementasi commit `433a070` sudah didorong ke `origin/main`. Pada 9 Des 2026 ~09:22 WIB, `game.js` publik HTTP **200** dan SHA-256 remote cocok byte-for-byte dengan lokal: `6895eb7db75491d65f881d74d92f8c67f4204834e2402c10aece55bad2612592`. Bukti mesin: `qa/v10fix-pages-results.json`. Commit ini hanya menambahkan receipt; kode game tetap sama. Tidak ada deploy/submit OpenGame. CATATAN KOORDINATOR (verifikasi mata sendiri): postur title dan roundhouse terkonfirmasi membaik (lihat laporan koordinator); jalan/coil/launcher/KO masih di bawah referensi Tekken sesuai verdict builder.
