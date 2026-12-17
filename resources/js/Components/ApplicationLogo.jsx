export default function ApplicationLogo({ className = "", ...props }) {
    return (
        <div className={`flex justify-center items-center ${className}`}>
            {/* Anillo exterior con degradado suave y sombra */}
            <div >
                {/* Anillo interior blanco que genera separación */}
                <div className="p-1 bg-white rounded-full">
                    {/* Contenedor de la imagen */}
                    <div className="w-28 h-28 flex items-center justify-center bg-white rounded-full overflow-hidden p-2">
                        <img
                            {...props}
                            src="/icons/icon-512x512.png"
                            alt="Logo del Sistema"
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
