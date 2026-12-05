const API_URL = 'https://dummyjson.com/products/search';
const LIMIT = 10;

async function obtenerProductos(search, skip = 0) {
    try {
        const respuesta = await fetch(`${API_URL}?q=${encodeURIComponent(search)}&limit=${LIMIT}&skip=${skip}`);

        if (!respuesta.ok) {
            throw new Error('Error al consultar')
        }

        const datos = await respuesta.json();
        
        // mapeo de productos solo con datos necesarios
        const productos = datos.products.map((producto) => ({
            id: producto.id,
            title: producto.title,
            category: producto.category,
            price: producto.price,
            stock: producto.stock,
            image: producto.images?.[0] || './img/no-image.jpg'
        }));

        return {
            products: productos,
            total: datos.total,
            skip: datos.skip,
            limit: datos.limit
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}


const btnBuscar = document.getElementById('btnBuscar');
const mensaje = document.getElementById('mensaje');
const btnAnterior = document.getElementById('btnAnterior');
const btnSiguiente = document.getElementById('btnSiguiente');
const paginaActual = document.getElementById('paginaActual');
const buscador = document.getElementById('buscador');

let terms = [];
let cache = {};
let busquedaActual = '';
let skipActual = 0;
let totalProductos = 0;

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
        imagen.src = producto.image;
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

const cargarProductos = async (search, skip = 0)=> {
    busquedaActual = search;
    skipActual = skip;
    btnBuscar.disabled = true;
    mensaje.textContent= `Buscando Productos....`;

    document.getElementById('productos').textContent = '';

    agregarTermino(search);

    try {
        let productos;

        if (cache[search] && cache[search][skip]) {
            console.log('Resultados obtenidos desde cache');
            productos = cache[search][skip];
        } else {
            console.log('Consultando API...');
            productos = await obtenerProductos(search, skip);

            if (!cache[search]) {
                cache[search] = {};
            }
            cache[search][skip] = productos;
        }

        mostrarProductos(productos);

        if (productos.total === 0) {
            mensaje.textContent = 'No se encontraron productos para esta búsqueda.';
        } else {
            mensaje.textContent = `Se encontraron ${productos.total} productos.`;
        }

        actualizarPaginacion(productos);

    } catch (error) {
        console.error('Error al cargar los productos:', error);

        mensaje.textContent = 'No fue posible cargar los productos. Verifica tu conexión e inténtalo nuevamente.';

        document.getElementById('productos').textContent = '';
    } finally {
        btnBuscar.disabled = false;
    }
};

// Valida datos de entrada
const validarBusqueda = (producto) => {
    const busqueda = producto.trim().toLowerCase();

    if (busqueda === '') {
        throw new Error("Debe ingresar el nombre del producto para buscar.");
    }

    return busqueda;
};


function agregarTermino(search) {
    if (!terms.includes(search)) {
        terms.unshift(search);

        if (terms.length > 5) {
            terms.pop();
        }
    }
    mostrarTerminos();
}


function mostrarTerminos() {
    const historial = document.getElementById('historial');
    historial.textContent = '';

    terms.forEach((term) => {
        const boton = document.createElement('button');

        boton.textContent = term;
        boton.classList.add('btn-termino');

        boton.addEventListener('click', () => {
            document.getElementById('buscador').value = term;
            cargarProductos(term);
        });

        historial.appendChild(boton);
    });
}

function actualizarPaginacion(productos) {
    totalProductos = productos.total;
    const totalPaginas = Math.ceil(totalProductos / LIMIT);
    const pagina = Math.floor(skipActual / LIMIT) + 1;

    paginaActual.textContent =
        `Página ${pagina} de ${totalPaginas}`;

    btnAnterior.disabled = skipActual === 0;
    btnSiguiente.disabled = skipActual + LIMIT >= totalProductos;
}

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

btnSiguiente.addEventListener('click', () => {
    if (skipActual + LIMIT < totalProductos) {
        cargarProductos(busquedaActual, skipActual + LIMIT);
    }
});


btnAnterior.addEventListener('click', () => {
    if (skipActual > 0) {
        cargarProductos(busquedaActual, skipActual - LIMIT);

    }
});

buscador.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        btnBuscar.click();
    }
});