// Babel solo se usa en las pruebas (Jest): Vite compila la app por su cuenta.
// "transform-vite-meta-env" reemplaza import.meta.env, que Jest no entiende.
module.exports = {
    presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
    ],
    plugins: ['babel-plugin-transform-vite-meta-env'],
}
