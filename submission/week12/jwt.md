# Jawaban Pertanyaan Lab Week 12: JWT Authentication

### Question 1: Mengapa JWT lebih baik daripada session-based authentication?
Karena JWT bersifat *stateless*, server tidak perlu menyimpan data sesi login di memori atau database. Informasi user dan masa berlaku sudah tersimpan di dalam token itu sendiri sehingga hemat memori server.

### Question 2: Mengapa secret key harus disimpan di environment variable, bukan di application.properties?
Agar *secret key* tidak ikut ter-upload ke repository Git dan bocor ke publik. Dengan menyimpannya di *environment variable* (`${JWT_SECRET}`), keamanan kunci tetap terjaga sehingga orang lain tidak bisa memalsukan *signature* token JWT.

### Question 3: Mengapa JwtAuthenticationFilter harus berjalan sebelum UsernamePasswordAuthenticationFilter?
Karena request API membawa token di header `Authorization: Bearer`, bukan form login biasa. `JwtAuthenticationFilter` harus mengecek token lebih dulu dan mendaftarkan identitas user ke `SecurityContext` agar tidak ditolak sebagai *unauthorized* (`401`) oleh Spring Security.

### Question 4: Mengapa endpoint `/api/auth/**` harus public, sedangkan `/api/products/**` harus authenticated?
Endpoint `/api/auth/**` harus *public* karena digunakan untuk proses login saat user belum memiliki token. Sebaliknya, `/api/products/**` harus *authenticated* untuk melindungi data produk agar hanya user yang sudah login dan punya token valid yang bisa mengakses atau mengubah datanya.

### Question 5: Mengapa token yang sudah dikirim dari browser masih valid setelah logout di frontend?
Karena JWT bersifat *stateless* dan server tidak mencatat daftar token yang sudah *logout*. Tombol *logout* di frontend hanya menghapus token dari `localStorage` browser, sehingga jika token lama masih disimpan dan dikirim ulang (misalnya lewat Postman), server tetap menganggapnya sah sampai masa berlakunya habis.