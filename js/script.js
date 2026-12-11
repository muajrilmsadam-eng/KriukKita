
// ==========================================
// 1. MENGAMBIL ELEMEN HTML
// ==========================================

const formPesanan = document.getElementById("formPesanan");
const daftarPesanan = document.getElementById("daftarPesanan");


// ==========================================
// 2. MEMBACA DATA LOCAL STORAGE
// ==========================================

function ambilDataPesanan() {
    try {
        const data = JSON.parse(localStorage.getItem("dataPesanan"));

        if (!Array.isArray(data)) {
            return [];
        }

        return data.filter(function(pesanan) {
            return (
                pesanan &&
                typeof pesanan.nama === "string" &&
                typeof pesanan.whatsapp === "string" &&
                typeof pesanan.produk === "string" &&
                Number.isSafeInteger(pesanan.jumlah) &&
                pesanan.jumlah >= 1
            );
        });

    } catch (error) {
        console.error("Gagal membaca data pesanan:", error);
        return [];
    }
}

let dataPesanan = ambilDataPesanan();


// ==========================================
// 3. FUNGSI MENYIMPAN PESANAN
// ==========================================

function simpanPesanan() {
    try {
        localStorage.setItem(
            "dataPesanan",
            JSON.stringify(dataPesanan)
        );

        return true;

    } catch (error) {
        console.error("Gagal menyimpan pesanan:", error);
        alert("Data gagal disimpan. Penyimpanan browser mungkin penuh.");
        return false;
    }
}


// ==========================================
// 4. MENANGANI FORM PEMESANAN
// ==========================================

if (formPesanan) {

    formPesanan.addEventListener("submit", function(event) {

        event.preventDefault();

        const nama = $("#nama").val().trim();
        const whatsapp = $("#whatsapp").val().trim();
        const produk = $("#produk").val();
        const jumlah = Number($("#jumlah").val());

        // Validasi nama
        if (nama === "") {
            alert("Nama pemesan harus diisi!");
            $("#nama").focus();
            return;
        }

        // Validasi nomor WhatsApp Indonesia
        const nomorValid = /^08[1-9][0-9]{7,10}$/.test(whatsapp);

        if (!nomorValid) {
            alert("Nomor WhatsApp tidak valid! Gunakan nomor Indonesia.");
            $("#whatsapp").focus();
            return;
        }

        // Validasi produk
        if (!produk || !$("#produk option").filter(function() {
            return this.value === produk;
        }).length) {
            alert("Silakan pilih produk yang tersedia!");
            $("#produk").focus();
            return;
        }

        // Validasi jumlah
        if (
            !Number.isSafeInteger(jumlah) ||
            jumlah < 1
        ) {
            alert("Jumlah pesanan minimal 1 dan harus berupa angka bulat!");
            $("#jumlah").focus();
            return;
        }

        // Membuat data pesanan baru
        const pesananBaru = {
            nama: nama,
            whatsapp: whatsapp,
            produk: produk,
            jumlah: jumlah
        };

        // Menambahkan pesanan ke array
        dataPesanan.push(pesananBaru);

        // Menyimpan dan memperbarui tabel
        if (simpanPesanan()) {

            tampilkanPesanan();

            alert("Pesanan berhasil ditambahkan!");

            formPesanan.reset();
        } else {
            // Mengembalikan array jika penyimpanan gagal
            dataPesanan.pop();
        }

    });

}


// ==========================================
// 5. MENAMPILKAN DATA PESANAN
// ==========================================

function tampilkanPesanan() {

    if (!daftarPesanan) return;

    // Menghapus isi tabel sebelumnya
    $("#daftarPesanan").children().remove();

    // Menampilkan pesan jika belum ada pesanan
    if (dataPesanan.length === 0) {

        const baris = document.createElement("tr");
        const kolom = document.createElement("td");

        kolom.colSpan = 6;
        kolom.textContent = "Belum ada pesanan.";

        baris.appendChild(kolom);
        daftarPesanan.appendChild(baris);

        return;
    }

    // Menampilkan seluruh data pesanan
    dataPesanan.forEach(function(pesanan, index) {

        const baris = document.createElement("tr");

        const kolomData = [
            index + 1,
            pesanan.nama,
            pesanan.whatsapp,
            pesanan.produk,
            pesanan.jumlah
        ];

        kolomData.forEach(function(nilai) {

            const kolom = document.createElement("td");

            kolom.textContent = nilai;

            baris.appendChild(kolom);

        });

        // Membuat tombol hapus
        const kolomAksi = document.createElement("td");

        const tombolHapus = $("<button>")
            .attr("type", "button")
            .addClass("tombol-hapus")
            .attr("data-index", index)
            .text("Hapus");

        kolomAksi.appendChild(tombolHapus[0]);

        baris.appendChild(kolomAksi);

        $("#daftarPesanan").append(baris);

    });

}


// ==========================================
// 6. MENGHAPUS DATA PESANAN
// ==========================================

function hapusPesanan(index) {

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= dataPesanan.length
    ) {
        return;
    }

    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus pesanan ini?"
    );

    if (konfirmasi) {

        const pesananTerhapus = dataPesanan.splice(index, 1);

        if (simpanPesanan()) {

            tampilkanPesanan();

            alert("Pesanan berhasil dihapus!");

        } else {

            // Mengembalikan data jika penyimpanan gagal
            dataPesanan.splice(index, 0, pesananTerhapus[0]);

            tampilkanPesanan();
        }

    }

}


// ==========================================
// 7. MEMILIH PRODUK DARI KATALOG
// ==========================================

function pilihProduk(namaProduk) {

    $("#produk").val(namaProduk);

    const bagianPesanan = document.getElementById("pesanan");

    if (bagianPesanan) {

        bagianPesanan.scrollIntoView({
            behavior: "smooth"
        });

        $("#nama").trigger("focus");
    }

}


// ==========================================
// 8. MEMUAT KATALOG MENGGUNAKAN AJAX
// ==========================================

$(document).ready(function() {

    $.ajax({

        url: "data/produk.json",
        method: "GET",
        dataType: "json",

        success: function(data) {

            const daftarProduk = $("#daftarProduk");

            daftarProduk.empty();

            // Memeriksa data produk
            if (!Array.isArray(data) || data.length === 0) {

                $("#statusProduk").text(
                    "Belum ada data produk yang tersedia."
                );

                daftarProduk.text(
                    "Data produk belum tersedia."
                );

                return;
            }

            // Memeriksa kelengkapan data produk
            const dataValid = data.every(function(produk) {
                return (
                    produk &&
                    typeof produk.nama === "string" &&
                    typeof produk.deskripsi === "string" &&
                    typeof produk.harga === "string" &&
                    typeof produk.gambar === "string"
                );
            });

            if (!dataValid) {

                $("#statusProduk").text(
                    "Format data produk tidak sesuai."
                );

                daftarProduk.text(
                    "Terjadi kesalahan pada data produk."
                );

                return;
            }

            // Mengosongkan status setelah berhasil dimuat
            $("#statusProduk").text("");

            // Membuat kartu produk
            $.each(data, function(index, produk) {

                const kartu = $("<div>")
                    .addClass("produk-card");

                const gambar = $("<img>")
                    .attr("src", produk.gambar)
                    .attr("alt", produk.nama);

                const info = $("<div>")
                    .addClass("produk-info");

                const nama = $("<h3>")
                    .text(produk.nama);

                const deskripsi = $("<p>")
                    .text(produk.deskripsi);

                const harga = $("<span>")
                    .text(produk.harga);

                const tombol = $("<button>")
                    .attr("type", "button")
                    .attr("data-produk", produk.nama)
                    .text("Pesan Sekarang");

                info.append(
                    nama,
                    deskripsi,
                    harga,
                    tombol
                );

                kartu.append(gambar, info);

                daftarProduk.append(kartu);

                // Animasi kartu produk
                kartu.hide()
                    .delay(index * 150)
                    .fadeIn(500);

            });

        },

        error: function(xhr, status, error) {

            console.error("AJAX Error:", error);
            console.error("Status:", status);
            console.error("Response:", xhr.responseText);

            $("#statusProduk").text(
                "Gagal memuat produk. Silakan coba kembali."
            );

            $("#daftarProduk").text(
                "Periksa file data/produk.json dan jalankan website menggunakan Live Server."
            );

        }

    });


    // ==========================================
    // 9. EVENT CLICK TOMBOL PESAN SEKARANG
    // ==========================================

    $("#daftarProduk").on("click", "button", function() {

        const namaProduk = $(this).attr("data-produk");

        pilihProduk(namaProduk);

    });


    // ==========================================
    // 10. EVENT MOUSEENTER KARTU PRODUK
    // ==========================================

    $("#daftarProduk").on("mouseenter", ".produk-card", function() {

        $(this).css({
            "transform": "translateY(-5px)",
            "box-shadow": "0 8px 20px rgba(0, 0, 0, 0.15)"
        });

    });


    // ==========================================
    // 11. EVENT MOUSELEAVE KARTU PRODUK
    // ==========================================

    $("#daftarProduk").on("mouseleave", ".produk-card", function() {

        $(this).css({
            "transform": "",
            "box-shadow": ""
        });

    });


    // ==========================================
    // 12. EVENT FOCUS DAN BLUR FORM
    // ==========================================

    $("#formPesanan").on("focus", "input, select", function() {

        $(this).css("border-color", "#d97706");

    });


    $("#formPesanan").on("blur", "input, select", function() {

        $(this).css("border-color", "");

    });


    // ==========================================
    // 13. EVENT CLICK TOMBOL HAPUS
    // ==========================================

    $("#daftarPesanan").on("click", ".tombol-hapus", function() {

        const index = Number($(this).attr("data-index"));

        hapusPesanan(index);

    });

});


// ==========================================
// 14. MENAMPILKAN PESANAN SAAT HALAMAN DIBUKA
// ==========================================

tampilkanPesanan();
