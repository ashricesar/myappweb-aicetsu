SUSUN.IN — PETUNJUK SINGKAT

1. Ekstrak folder susun-in.
2. Masukkan dua file audio milikmu ke folder assets/sfx/ dengan nama persis:
   - sfx-90s ding.mp3
   - sfx-applause.mp3
3. Buka index.html melalui server lokal (disarankan), misalnya ekstensi Live Server di VS Code.
   Karena JavaScript menggunakan ES Modules, membuka file langsung dengan double-click bisa diblokir browser.
4. Untuk menambah kata, edit file:
   - js/words/indonesia.js untuk bahasa Indonesia
   - js/words/english.js untuk bahasa Inggris
   Tambahkan kata di dalam daftar, pisahkan dengan koma. Masukkan satu kata tanpa spasi.

FITUR
- Pilihan bahasa Indonesia / English dengan bank kata terpisah.
- Kotak jawaban dan tombol huruf dibuat otomatis sesuai panjang kata.
- Huruf diacak setiap ronde.
- Ketuk huruf untuk memasukkannya ke kotak paling kiri yang kosong.
- Ketuk kotak berisi untuk mengembalikan huruf ke bank.
- Stopwatch mulai saat huruf pertama dipilih dan berhenti saat jawaban benar.
- Jawaban salah tetap terlihat dan bisa diperbaiki dengan mengetuk kotak huruf.
- Reset Kata mengambil kata baru dan mengatur ulang timer.
- Jawaban benar memutar applause, menampilkan confetti, dan tombol Kata Berikutnya.

CATATAN
- Jika bank kata hanya berisi satu kata, kata yang sama tentu akan terpilih lagi saat reset.
- SFX tidak disertakan karena file audio berasal dari pengguna.
