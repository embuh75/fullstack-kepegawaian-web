<?php

namespace App\Helpers\RakitValidator;

use App\Helpers\RakitValidator\ValidatorFactory;

class AuthValidator
{
    public function login(array $data)
    {
        $validator = ValidatorFactory::make();

        $validation = $validator->make($data, [
            'email' => 'required|email',
            'password' => 'required|min:8'
        ]);
        $validation->validate();

        return $validation;
    }
}
