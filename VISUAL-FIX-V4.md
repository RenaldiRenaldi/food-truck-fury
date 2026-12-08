# Visual fix pass V4 — 8 December 2026

Permintaan Rey: “perbaiki lagi detail masa bentuk badan nya gitu” dan “JANGAN LUPA suara musik DAN ramai penonton.” Ref-00 dibuka langsung dengan image viewer **sebelum mengubah gambar**, lalu screenshot baru diperiksa berdampingan dengan ref yang sama. `VISUAL-FIX-V3.md` dan `../VISUAL-STANDARD-SLICE2.md` dibaca. Tidak ada deploy/submit.

## Badan: perubahan di renderer kanonis

Semua perubahan anatomi berada di `paintCharacter`, sehingga arena, title, avatar HUD, select, shop, kostum dan hasil menggunakan bentuk yang sama. Nilai `FIGHTERS.scale` tidak berubah.

| Bagian | Taco Titan | Ramen Ronin |
|---|---|---|
| Kepala | Lebar transform gambar diturunkan dari 1,18 menjadi 1,05; kepala tidak ikut melebar berlebihan. Bentuk wajah, jenggot, ekspresi dan keringat dipertahankan. | Lebar transform gambar 1,03 → 1,08 mengikuti torso yang lebih berisi; bentuk wajah/bandana dipertahankan. |
| Topi/leher | Topi tinggi dan scarf cabai tetap selaras di atas bahu; tidak ada perubahan framing menu/HUD. | Bandana, leher dan ekornya tetap tersambung ke bahu. |
| Bahu | Kontur bahu dan sleeve digambar ulang dengan kurva, bahu terpisah dari perut. | Torso melebar pada bahu (parameter gambar 45 → 53); kurva bahu–lengan lebih kokoh. |
| Dada | Jas putih dan kancing lebih terlihat; bib merah besar dihapus dari dada. | Dada biru lebih berisi, kostum dan motif mangkuk tetap mengikuti torso. |
| Perut | Siluet membulat di sisi jas, highlight lengkung dan shadow di bawah volume perut. Tidak lagi diperlebar global menjadi balok. | Transisi dada–perut–pinggang lebih penuh; siluet sisi torso tidak hanya dua garis panjang. |
| Pinggang/celemek | Garis ikat pinggang melengkung, panel celemek merah dimulai di pinggang dan menggantung di depan paha; saku/taco dipindah ke panel ini. Perut putih sekarang terlihat. | Pinggang/sabuk melengkung; celemek hitam panjang dan emblem ramen dipertahankan. |
| Lengan | Sleeve depan melengkung; massa lengan belakang diperkecil dan shadownya disesuaikan dengan kontur baru. Lengan depan tetap menunjukkan forearm dengan shade otot. | Bahu dan sleeve depan melengkung; hubungan torso–lengan lebih lebar. |
| Tangan | Radius kepalan belakang 26 → 19 (lebar) dan 26 → 21 (tinggi); depan 22 → 18 dan 23 → 20. Genggaman wajan tetap pada tangan. | Ukuran tangan tetap, kini seimbang dengan torso yang lebih berisi; sumpit tetap di genggaman. |
| Kaki | Pangkal celana dinaikkan dari sekitar y −103 ke −124/−130 pada gambar saja; paha dan betis lebih panjang, kontur melengkung. Tidak ada perubahan kaki collision atau posisi floor. | Dua poligon kaki panjang diganti kontur paha–lutut–betis melengkung dan lebih penuh; stance lebar dipertahankan. |
| Sepatu | Bot, sole dan tali tetap; transform horizontal lebih sempit mengurangi kesan bot/kepalan terlalu besar. | Sneakers, sole putih dan tali tetap; menyambung pada kontur kaki baru. |

Ini masih gambar vektor kartun dengan sendi sederhana; bukan anatomi/gestur ilustrasi ref-00 yang sudah setara sepenuhnya.

## Crowd visual dan suara

- Barisan lama di cache latar diganti **39 orang dalam dua baris** dengan pakaian, warna kulit, wajah dan tangan. Crowd digambar pada refresh latar 24 Hz (12 Hz pada low) agar tidak menambah komposit kanvas per frame; setiap event reaksi memaksa refresh langsung. Budget partikel gameplay tidak berubah.
- Setiap orang memiliki fase/frekuensi sendiri untuk lompatan, ayunan badan dan dua lengan dengan siku. Tidak ada satu baris yang dibuat diam saat idle.
- Hit heavy/command dan hit Super yang benar-benar tersambung memperbesar lompatan; aktivasi Super dan akhir ronde memulai reaksi lebih lama. Confetti kecil digambar sebagai efek crowd, bukan projectile/partikel gameplay. Hit berikutnya tidak memendekkan reaksi Super/K.O.
- Punish Counter menghentikan lompatan selama 0,85 detik, tangan mendekat ke wajah dan mulut menjadi “O”; confetti berhenti. Setelah itu sorakan normal kembali. Reaksi memakai jam presentasi, tidak mengubah hitstop, AI atau tempo laga.
- Cue WebAudio baru `crowd-cheer` (lapisan suara sinus berjenjang + breath noise tersaring) pada Super dan akhir ronde; `crowd-clap` (18 tepukan noise pendek yang terjadwal di audio clock) saat ronde selesai.
- Kanal crowd tersendiri, gain 0,28 × setting SFX, di bawah kanal SFX 0,56 dan musik 0,62 pada setting yang sama. Gain sumber juga rendah. Master mute dan slider SFX berlaku pada crowd. Punish meredam kanal crowd, termasuk suara yang sudah terjadwal, lalu memulihkannya setelah reaksi terkejut.
- Tidak ada audio lama yang dihapus/diganti; musik chiptune 148 BPM dan 26 cue lama dipertahankan.

## Evidence dan checklist ref-00

Screenshot wajib: `shots/title-{1024,512}-v4.png`, `shots/arena-{1024,512}-v4.png`, `shots/select-1024-v4.png`. Tambahan: select 512, shop kedua fighter, kedua skin, pose serang, kedua hasil menang/kalah dan frame crowd idle/Super/Punish/K.O. pada 1024/512. Setiap screenshot memiliki `shots/comparison-*-v4.jpg` dengan ref-00 di kiri tanpa mengubah warna screenshot. `review-sheet-*-v4.jpg` mengelompokkan semua perbandingan.

`qa/v4-captures.cjs` menggunakan build lokal tanpa modifikasi melalui menu dan tombol sebenarnya. `qa/v4-previews.cjs` memakai menu sebenarnya untuk select/shop dan salinan intercepted untuk pose/skin/reaksi terkontrol; fixture tersebut tidak dikirim di `game.js` dan bukan bukti kemenangan gameplay. Pertandingan CPU dan Local 2P tetap diuji lewat input nyata oleh suite lama.

| Pemeriksaan di 1024 + 512 | Hasil review gambar |
|---|---|
| Kepala–bahu–torso kedua fighter | Lebih seimbang; kepala Titan tidak lagi melebar berlebihan. |
| Dada/perut/pinggang Titan dapat dibedakan | Perut jas putih terlihat, contour/shadow membulat dan ikat pinggang jelas; volume masih lebih sederhana dari ref. |
| Lengan/tangan Titan | Kepalan lebih kecil, sleeve dan forearm terhubung; detail jari/otot masih terbatas. |
| Paha/betis/sepatu Titan | Kaki lebih panjang dan menopang torso; stance masih lebih tegak dibanding ref. |
| Torso–kaki Ronin | Dada/bahu lebih berisi dan kaki tidak sekadar garis/poligon tipis; masih belum pose rendah dinamis ref. |
| Topi, bandana, scarf, motif, senjata | Identitas tetap terbaca; mie/wajan tidak menggantikan wajah. |
| HUD avatar | Kedua wajah tetap terlihat di lingkaran. |
| Title/select/shop/skin/hasil | Renderer yang sama; diperiksa kembali pada comparison sheets, bukan hanya arena. |
| Crowd idle/reaksi | Dua baris terlihat, fase tangan/lompatan berbeda; Super/K.O. ada confetti; Punish tangan/mulut berubah. Gerak dibaca dari frame berurutan, bukan ditonton pada kecepatan nyata. |

## QA dan batas bukti

Suite lama dijalankan berurutan: browser-check, input-check, menu-storage, review-check, local-match, played-matches, mode-check, local-touch dan final-captures lulus. CPU menang 2–0 dan kalah 0–2 serta rematch, Local 2P dua ronde penuh dan rematch lulus. Semua output mentah, termasuk kegagalan, disimpan di `qa/v4-checks.txt`.

**Performa belum hijau di host ini:** `audio-performance.cjs` berulang kali gagal pada ambang ≥45 FPS: median 33,3 ms (~30 FPS), p95 66,6–83,3 ms. Pembanding `qa/v4-baseline-perf.cjs` menyajikan `game.js` dari commit dasar melalui route fixture pada browser/host yang sama dan juga mendapat median 33,3 ms, p95 83,3 ms. Ini menunjukkan keterbatasan host memengaruhi baseline, tetapi bukan alasan untuk menyebut V4 lulus. Optimasi crowd menghapus kanvas komposit tambahan per frame; crowd berbagi refresh latar yang sudah ada, event tetap memaksa refresh. Tidak menurunkan setting atau angka gameplay untuk meluluskan tes.

Karena FPS gate menghentikan suite sebelum bagian audio, `qa/v4-audio-diagnostic.cjs` menjalankan bagian sinyal yang sama dengan FPS dicatat terpisah; skrip ini **tidak menggantikan** kegagalan performa. `qa/v4-crowd-audio.cjs` tambahan lulus: menu 148 BPM melewati satu frase 64 langkah (79 langkah teramati), jarak langkah maksimum 0,101351 detik; musik arena aktif, master mute RMS 0; cheer Super dari tombol U, clap akhir ronde, crowd duck RMS 0 dan kembali ~0,158 pada nada probe. RMS crowd-cheer ~0,000773 dan clap ~0,000170 versus heavy ~0,006169 dan mix arena ~0,01664. Nada probe hanya fixture QA, tidak ada di game.

Kegagalan fixture tambahan juga dicatat: input beruntun terlalu cepat pernah gagal memulai Super; jeda/periksa screen ditambah. Pembacaan `AudioParam.value` untuk automasi gain mengembalikan nilai terjadwal, sehingga uji duck diperbaiki menjadi pengukuran sinyal melalui analyser (sebelum/selama/setelah). Hasil sinyal final yang menjadi bukti, bukan sekadar angka parameter.

`qa/visual-scope-v4.json` membandingkan dengan `2e913e2`: spesifikasi fighter/storage sama; seluruh suffix renderer efek, UI, mode, shop, reward, simulation, input dan AI sama setelah menghapus empat hook crowd presentasi. Hash suffix yang dinormalisasi identik. Tidak mengubah damage, hitbox, collision, AI, angka ekonomi atau aturan mode.

Belum ada orang yang mendengarkan hasil audio ini. Pemeriksaan musik/crowd/SFX adalah pengukuran sinyal dan jadwal WebAudio, bukan penilaian telinga atas timbre/mix. Real phone/Safari belum diverifikasi. Ref-00 tetap target, bukan klaim persetujuan seni dari Rey.

## Verdict

Proporsi dan pemisahan bagian badan membaik, crowd lebih padat dan bereaksi. **Kemiripan keseluruhan masih sekitar 60–65% secara subjektif**, bukan skor objektif dan bukan 100%. Bentuk vektor, tangan, pose tegak, hatching/tekstur, bayangan dan kedalaman pasar masih jauh lebih sederhana daripada ref-00. Nit: telapak/jari terbatas; title memakai stance tegak; detail label kecil pada 512 dan sebagian dekor bisa tertutup kerumunan/fighter. Tidak memperluas pass ini ke perubahan latar atau gameplay untuk menutupi gap tersebut.

## Pemeriksaan akhir setelah restart VM

Working tree diperiksa kembali tanpa mengubah `game.js`: `node --check game.js`, `git diff --check`, kesamaan kode gameplay setelah menghapus hook presentasi, kelengkapan screenshot wajib beserta comparison, dan parsing seluruh JSON V4 lulus. Log lama tetap utuh: hasil akhir pemeriksaan fungsional/audio EXIT 0, tetapi kegagalan ambang performa EXIT 1 tetap berlaku. Tidak mengklaim seluruh suite hijau.

Review independen menemukan proporsi membaik dan shadow lengan sudah tersambung. Nit tambahan yang terlihat: topi Titan masih sangat tinggi dan stance tegak; stat select 512 bertumpuk; footer shop 512 padat; panel hasil menutupi mayoritas pose (tersedia capture fixture `pose-*-v4.png` tanpa panel untuk memeriksa anatomi); beberapa lettering dunia tertutup. Ini dicatat sebagai gap, bukan diubah lagi dalam tahap commit.
