import defaultTheme from 'tailwindcss/defaultTheme';
import colors from 'tailwindcss/colors';

import withMT from "@material-tailwind/react/utils/withMT";

/** @type {import('tailwindcss').Config} */
export default withMT ({
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            // withMT reemplaza la paleta de Tailwind por la de Material Design,
            // por lo que slate-*, emerald-*, etc. NO existían y se ignoraban en silencio.
            // Se restauran aquí (solo se genera CSS de las que realmente se usan).
            colors: {
                slate: colors.slate,
                zinc: colors.zinc,
                neutral: colors.neutral,
                emerald: colors.emerald,
                sky: colors.sky,
                rose: colors.rose,
            },
        },
    },

    plugins: [],
});