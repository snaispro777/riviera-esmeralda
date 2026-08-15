<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class LogoController extends Controller
{
    public function upload(Request $request)
    {
        $request->validate([
            'logo' => 'required|image|mimes:png|max:2048',
        ]);

        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = 'app-logo.png';

            @unlink(public_path('app-logo.png'));
            @unlink(public_path('app-logo.jpg'));
            @unlink(public_path('app-logo.jpeg'));

            $file->move(public_path(), $filename);

            return back()->with('success', 'Logo de la aplicación actualizado correctamente.');
        }

        return back()->with('error', 'No se pudo subir el logo.');
    }

    public function uploadSeatingHeader(Request $request)
    {
        $request->validate([
            'seating_header' => 'required|image|mimes:png|max:3072',
        ]);

        if ($request->hasFile('seating_header')) {
            $file = $request->file('seating_header');
            $filename = 'seating-header.png';

            @unlink(public_path('seating-header.png'));
            @unlink(public_path('seating-header.jpg'));
            @unlink(public_path('seating-header.jpeg'));

            $file->move(public_path(), $filename);

            return back()->with('success', 'Imagen de título de planilla actualizada correctamente.');
        }

        return back()->with('error', 'No se pudo subir la imagen del título de la planilla.');
    }
}
