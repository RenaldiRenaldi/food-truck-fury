# Standar visual wajib Slice 2 — Food-Truck Fury

Patokan gaya mutlak: **ref-00-concept-food-truck-fury.webp**, dibuka sebagai gambar saat bekerja. Bentuk, skala, palet, kostum, wajah, senjata, dan kepadatan detail harus dibandingkan dengan gambar, bukan disimpulkan dari teks saja.

1. Setiap fighter baru wajib mempunyai referensi **gambar** sebelum sprite dikerjakan. Spek tertulis bukan pengganti gambar yang disetujui.
2. Bentuk/proporsi/detail diperiksa satu per satu: siluet hitam terbaca dalam satu detik; kepala, tangan, senjata dan kaki proporsional; tubuh tidak menjadi susunan segitiga/blok; outline paling kuat di fighter, cel shadow mengikuti volume.
3. Sebelum disebut selesai, buka screenshot berdampingan dengan referensi pada 1024 dan 512px, untuk idle, serang, menang/kalah, avatar HUD, pilih karakter, shop dan hasil. Periksa setiap skin juga.
4. Semua gambar karakter memakai renderer/aset kanonis yang sama. Preview harus menyediakan ruang topi/ekor/senjata, tanpa menabrak nama atau tombol. Avatar harus memperlihatkan wajah, bukan lingkaran kosong.
5. Tiap kostum minimal tiga detail khas; motif mengikuti kain dan bergerak bersama anggota tubuh. Wajah harus ekspresif; senjata utuh, dipegang jelas dan berbeda dari fighter lain.
6. Stage tetap hidup: lampu string hangat, neon jenuh, lampion berusuk, uap, crowd, papan harga, hasil bumi dan sisa makanan. Tidak ada massa besar kosong atau bentuk abstrak tanpa fungsi.
7. Pisahkan skala visual dari collision, damage, tempo dan AI. Perubahan visual wajib melewati suite gameplay, 2P, shop, storage, audio dan performa yang sudah ada. Jangan menutup kegagalan tes dengan mengubah aturan game.
8. Lakukan review gambar kedua setelah implementasi; nama papan, HUD, wajah dan senjata wajib diperiksa lagi setelah satu elemen dipindah. Efek mie/api tidak boleh menutupi wajah atau tulisan utama.

Referensi roster:

- Sashimi Sensei: ref-09 di `refs/` (gambar sudah ada).
- Smokehouse Sam: ref-10 di `refs/` (gambar sudah ada).
- Kebab Knight: ref-14-kebab-knight-spec.md (spek baru, **belum gambar**).
- Dessert Duchess: ref-15-dessert-duchess-spec.md (spek baru, **belum gambar**).
- Seluruhnya tunduk pada gaya ref-00; jangan membuat ulang ref-09/10.

Pelajaran penolakan Slice 1: v1 ditolak karena gelap/kusam, fighter tertutup menu, sign tertutup, papan kosong dan karakter bertumpuk. V2 membenahi layout dan terang tetapi proporsi masih kaku, Titan kurang besar, piramida kosong mendominasi tengah, tanda terpotong, kostum serta detail pasar belum mengikuti gambar. Menambah dekorasi saja tidak menyamakan anatomi, gestur dan volume ilustrasi. Kemiripan tidak boleh diklaim 100%; persetujuan seni tetap milik Rey.
