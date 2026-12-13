<?php

/**
 * Controller: Auth
 * Menangani registrasi, login, dan logout
 */

namespace App\Controllers;

use App\Helpers\Response;
use App\Middleware\AuthMiddleware;
use App\Helpers\RakitValidator\AuthValidator;
use App\Helpers\RakitValidator\UserValidator;
use App\Models\PenggunaModel;
use App\Helpers\Upload;

class AuthController
{
    /**
     * POST /api/auth/login
     * Login dan return JWT token
     */
    public function login(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        // Validasi input
        $validator = new AuthValidator()->login($data);

        if ($validator->fails()) {
            Response::error('Validasi gagal.', $validator->errors()->firstOfAll());
        }

        // Cari pengguna
        $pengguna = PenggunaModel::where('email', $data['email'])->first();

        if (!$pengguna || !password_verify($data['password'], $pengguna['password'])) {

            Response::error('Email atau password salah.', null, 401);
        }

        // Generate JWT token
        $token = AuthMiddleware::generateToken([
            'id'    => $pengguna['id'],
            'email' => $pengguna['email'],
            'role'  => $pengguna['role']
        ]);

        Response::success([
            'token' => $token,
            'user'  => [
                'id'           => $pengguna['id'],
                'nama'         => $pengguna['nama'],
                'foto' => $pengguna['foto'] ?
                    [
                        'fileName' => $pengguna['foto'],
                        'path' => $_ENV['APP_URL'] . '/uploads/pengguna/' . $pengguna['foto']
                    ] : null,
                'email'        => $pengguna['email'],
                'role'         => $pengguna['role'],
                'status_aktif' => $pengguna['status_aktif']
            ]
        ], 'Login berhasil.');
    }

    public function me(): void
    {
        try {
            $id = AuthMiddleware::authenticate()->id;
            $user = PenggunaModel::find($id);

            if (!$user) {
                Response::error('User tidak ditemukan', null, 404);
            }

            $user = [
                'user' => [
                    'id' => $user['id'],
                    'nama' => $user['nama'],
                    'foto' => $user['foto'] ?
                        [
                            'fileName' => $user['foto'],
                            'path' => $_ENV['APP_URL'] . '/uploads/pengguna/' . $user['foto']
                        ] : null,
                    'email' => $user['email'],
                    'whatsapp' => $user['whatsapp'],
                    'role' => $user['role'],
                    'status_aktif' => $user['status_aktif'],
                    'last_login' => $user['last_login_at'],
                    'created_at' => $user['created_at'],
                    'updated_at' => $user['updated_at'],
                ]
            ];

            Response::success($user, 'Token valid.');
        } catch (\Exception $e) {
            Response::error('Sesi tidak valid', null, 401);
        }
    }

    public function update()
    {
        $userId = AuthMiddleware::authenticate()->id;
        $currentUser = PenggunaModel::find($userId);

        [$data, $_FILES] = request_parse_body();

        // Validasi
        $validator = new UserValidator()->update($data, $userId);

        if ($validator->fails()) {
            Response::error('Validasi gagal.', $validator->errors()->firstOfAll());
        }

        $validatedData = $validator->getValidatedData();

        // update gambar jika ada dan masukin ke db
        if ($_FILES) {

            $fileName = new Upload()->uploadImage('foto', 'pengguna');

            if (!$fileName['success']) {
                Response::error('Terjadi Kesalahan Saat Mengunggah File.', $fileName['error']);
            }

            $validatedData['foto'] = $fileName['fileName'];

            if ($currentUser['foto']) Upload::deleteFile('uploads/pengguna/' . $currentUser['foto']);
        }

        if ($validatedData['new_password']) {
            $validatedData['password'] = password_hash($validatedData['new_password'], PASSWORD_DEFAULT);
        }

        // validasi password saat ini
        if (!password_verify($data['current_password'], $currentUser['password'])) {
            Response::error('Password saat ini salah.', null, 401);
        }

        $currentUser->update($validatedData);

        // Respon
        unset($validatedData['password']);
        Response::success($validatedData, 'Data pegawai berhasil diperbarui.');
    }
}
