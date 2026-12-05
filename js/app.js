const API_URL = 'https://dummyjson.com/products/search';

async function obtenerProductos(search, skip = 0) {
    try {
        const limit = 10;
        
        const respuesta = await fetch(`${API_URL}/?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`);

        if (!respuesta.ok) {
            throw new Error('Error al consultar')
        }

        const productos = await respuesta.json();
        return productos;
    } catch (error) {
        console.error(error);
    }
}