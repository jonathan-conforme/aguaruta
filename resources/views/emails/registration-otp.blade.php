<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Código de Verificación - AquaRutaTech</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; border: 1px solid #e2e8f0;">

        <div style="text-align: center; margin-bottom: 20px;">
            <img src="{{ $message->embed(public_path('icons/icon-512x512.png')) }}"
                 alt="Logo AquaRutaTech"
                 style="width: 100px; height: 100px; border-radius: 50%; object-fit: contain; border: 3px solid #dbeafe; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        </div>

        <h2 style="color: #2563eb; margin-bottom: 20px; text-align: center;">Verifica tu correo electrónico</h2>

        <p>Hola, <strong>{{ $user->name }}</strong>.</p>
        <p>Gracias por registrarte en <strong>AquaRutaTech</strong>. Para activar tus 15 días de prueba gratuita y configurar tu distribuidora, ingresa el siguiente código de verificación:</p>

        <div style="background-color: #f8fafc; padding: 22px; border-radius: 8px; margin: 25px 0; border: 1px dashed #93c5fd; text-align: center;">
            <span style="display: block; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; margin-bottom: 8px;">
                Tu código de seguridad
            </span>
            <span style="font-size: 34px; font-weight: bold; letter-spacing: 10px; color: #1e3a8a; font-family: 'Courier New', monospace;">
                {{ $code }}
            </span>
        </div>

        <p style="color: #64748b; font-size: 13px;">
            * Este código expirará en <strong>5 minutos</strong> por motivos de seguridad. Si tú no realizaste este registro, puedes ignorar este mensaje tranquilamente.
        </p>

        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">
            Este es un correo automático, por favor no respondas a este mensaje.<br>
            © {{ date('Y') }} AquaRutaTech Ecuador. Sin contrato de permanencia.
        </p>
    </div>
</body>
</html>