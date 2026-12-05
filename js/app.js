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


const btnBuscar = document.getElementById('btnBuscar');
const mensaje = document.getElementById('mensaje');

function mostrarProductos(productos) {
    const contenedor = document.getElementById('productos');
    contenedor.textContent = '';

    if (productos.products.length === 0) {
        contenedor.textContent = 'No se encontraron productos.';
        return;
    }

    productos.products.forEach((producto) => {

        const tarjeta = document.createElement('div');
        tarjeta.classList.add('tarjeta');

        const imagen = document.createElement('img');
        imagen.src = producto.images && producto.images.length > 0
            ? producto.images[0]
            : './img/no-image.jpg';

        imagen.alt = producto.title;


        const id = document.createElement('p');
        id.textContent = `ID: ${producto.id}`;

        const titulo = document.createElement('h3');
        titulo.textContent = producto.title;

        const precio = document.createElement('p');
        precio.textContent = `Precio: $${producto.price}`;

        const categoria = document.createElement('p');
        categoria.textContent = `Categoría: ${producto.category}`;

        const stock = document.createElement('p');
        stock.textContent = `Stock: ${producto.stock} unidades`;

        tarjeta.appendChild(id);
        tarjeta.appendChild(imagen);
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(precio);
        tarjeta.appendChild(categoria);
        tarjeta.appendChild(stock);

        contenedor.appendChild(tarjeta);
    });
}

const cargarProductos = (search)=> {
    btnBuscar.disabled = true;
    mensaje.innerHTML= `Buscando Productos....`;

    document.getElementById('productos').textContent = '';

    obtenerProductos(search)
        .then((productos) => {
            mostrarProductos(productos);
            mensaje.textContent = `Se encontraron ${productos.total} productos.`;
        })
        .catch((error) => {
            mensaje.textContent = 'Error: ' + error.message;
        })
        .finally(() => {
            btnBuscar.disabled = false;
        });
};

// Valida datos de entrada
const validarBusqueda = (producto) => {
    const busqueda = producto.trim().toLowerCase();

    if (busqueda === '') {
        throw new Error("Debe ingresar el nombre del producto para buscar.");
    }

    return busqueda;
};

btnBuscar.addEventListener('click', () => {
    try {
        const producto_buscar = document.getElementById('buscador').value;
        const busqueda =validarBusqueda(producto_buscar);

        cargarProductos(busqueda);
    } catch (error) {
        mensaje.textContent = "Error: " + error.message;
    } finally {
        console.log("Proceso de busqueda finalizado.");
    }
});