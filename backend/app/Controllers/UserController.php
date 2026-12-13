<?php

/**
 * Controller: User
 * Menangani registrasi, list user, cari(id), update, hapus user
 */

namespace App\Controllers;

use App\Helpers\Response;
use App\Middleware\AuthMiddleware;
use App\Middleware\RoleMiddleware;
use App\Helpers\RakitValidator\UserValidator;
use App\Models\PenggunaModel;
use App\Helpers\Upload;

class UserController
{
    /**
     * POST /api/auth/register
     * Register (tambah pengguna)
     */
    public function register()
    {
        $user = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($user);

        $pengguna = new PenggunaModel();

        // Validasi input
        $validator = new UserValidator()->register($_POST);

        if ($validator->fails()) {
            Response::error('Validasi gagal.', $validator->errors()->firstOfAll());
        }

        // siapkan data dan masukan db
        $data = $validator->getValidatedData();

        if ($_FILES) {
            $upload = new Upload()->uploadImage('foto', 'pengguna');

            if (!$upload['success']) {
                Response::error('Terjadi Kesalahan Saat Mengunggah File.', $upload['error']);
            }

            $data['foto'] = $upload['fileName'];
        }

        $data['password'] = password_hash($data['password'], PASSWORD_DEFAULT);

        $result = $pengguna->create($data);

        // Respon
        unset($result['password']);
        Response::success($result, 'Registrasi pengguna berhasil.');
    }

    /**
     * GET /api/v1/user/users
     * ambil semua data user
     */
    public function index(): void
    {
        $user = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($user);

        $page = (int)($_GET['page'] ?? 1);
        $per_page = (int)($_GET['per_page'] ?? 10);
        $search = (string)($_GET['search'] ?? '');

        // hanya list yang bukan admin
        $query = PenggunaModel::query()->where('role', '!=', 'admin');

        // cari nama
        if ($search) {
            $query->where('nama', 'LIKE', "%{$search}%");
        }

        $pagination = $query->paginate($per_page, ['*'], 'page', $page);

        $items = array_map(function ($item) {
            // buang data yg gak perlu tampilin ke client
            unset($item['password']);

            if ($item['foto']) {
                $item['foto'] = [
                    'fileName' => $item['foto'],
                    'path' => $_ENV['APP_URL'] . '/uploads/pengguna/' . $item['foto']
                ];
            }

            return $item;
        }, $pagination->items());

        $data = [
            'items' => $items,
            'pagination' => [
                'current_page' => $pagination->currentPage(),
                'last_page' => $pagination->lastPage(),
                'per_page' => $pagination->perPage(),
                'total' => $pagination->total(),
                'has_more' => $pagination->hasMorePages(),
            ]
        ];

        if ($search && !$data['items']) Response::error("data user tidak ditemukan.", "NOT FOUND", 404);
        // if (!$pagination->hasMorePages()) // lakukan sesuatu ketika halaman melebihi maksimal;

        Response::success($data, 'Data pengguna berhasil diambil.');
    }

    /**
     * GET /api/v1/user/id
     * ambil data user dari id
     */
    public function find(int $id)
    {
        $user = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($user);

        $user = new PenggunaModel()->find($id);

        if (!$user) Response::error('Data pengguna tidak ditemukan.', 'NOT FOUND', 404);

        if ($user['foto']) {
            $user['foto'] = [
                'fileName' => $user['foto'],
                'path' => $_ENV['APP_URL'] . '/uploads/pengguna/' . $user['foto']
            ];
        }

        // Respon
        unset($user['password']);
        Response::success($user, 'Data pengguna berhasil ditemukan.');
    }

    public function update(int $id)
    {
        $user = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($user);

        [$data, $_FILES] = request_parse_body();

        // cari pegawai yang mau diupdate
        $pengguna = PenggunaModel::find($id);
        if (!$pengguna) Response::error('Data pengguna tidak ditemukan.', 'NOT FOUND', 404);

        // Validasi
        $validator = new UserValidator()->update($data, $id);

        if ($validator->fails()) {
            Response::error('Validasi gagal.', $validator->errors()->firstOfAll());
        }

        $validatedData = $validator->getValidatedData();

        if ($validatedData['password']) {
            $validatedData['password'] = password_hash($validatedData['password'], PASSWORD_DEFAULT);
        }

        // update gambar jika ada dan masukin ke db
        if ($_FILES) {

            $fileName = new Upload()->uploadImage('foto', 'pengguna');

            if (!$fileName['success']) {
                Response::error('Terjadi Kesalahan Saat Mengunggah File.', $fileName['error']);
            }

            $validatedData['foto'] = $fileName['fileName'];

            if ($pengguna['foto']) Upload::deleteFile('uploads/pengguna/' . $pengguna['foto']);
        }

        $pengguna->update($validatedData);

        // Respon
        unset($validatedData['password']);
        Response::success($validatedData, 'Data pengguna berhasil diperbarui.');
    }

    /**
     * DEL /api/auth/delete
     * Delete (hapus pengguna)
     */
    public function delete(int $id)
    {
        $user = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($user);

        $pengguna = PenggunaModel::find($id);

        if (!$pengguna) {
            Response::error('Pengguna tidak ditemukan.', 'NOT FOUND', 404);
        }

        if ($pengguna['foto']) Upload::deleteFile('uploads/pengguna/' . $pengguna['foto']);

        $pengguna->destroy($id);

        Response::success('Data pengguna berhasil dihapus.');
    }
};
