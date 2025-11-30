import axios from 'axios';
import Swal from 'sweetalert2';

document.addEventListener('DOMContentLoaded', () => {
    const skills = document.querySelector('.lista-conocimientos');

    // Limpiar las alertas
    let alertas = document.querySelector('.alertas');

    if (alertas) {
        limpiarAlertas();
    }

    if (skills) {
        skills.addEventListener('click', agregarSkills);

        // Una vez que estamos en editar, llamar la funcion
        skillsSeleccionados();
    }

    const vacantesListado = document.querySelector('.panel-administracion');

    if (vacantesListado) {
        vacantesListado.addEventListener('click', accionesListado);
    }
})

const skills = new Set();
const agregarSkills = e => {
    if (e.target.tagName === 'LI') {
        if (e.target.classList.contains('activo')) {
            // Quitarlo del set y quitar la clase
            skills.delete(e.target.textContent);
            e.target.classList.remove('activo');
        } else {
            // Agregar set y clase
            skills.add(e.target.textContent);
            e.target.classList.add('activo');
        }
    }

    const skillsArray = [...skills]
    document.querySelector('#skills').value = skillsArray;
}

const skillsSeleccionados = () => {

    const seleccionadas = Array.from(document.querySelectorAll('.lista-conocimientos .activo'));

    //console.log(seleccionadas)

    seleccionadas.forEach(seleccionada => {
        skills.add(seleccionada.textContent);
    })

    // inyectarlo en el hidden
    const skillsArray = [...skills]
    document.querySelector('#skills').value = skillsArray;
}

const limpiarAlertas = () => {
    const alertas = document.querySelector('.alertas')
    const interval = setInterval(() => {
        if (alertas.children.length > 0) {
            alertas.removeChild(alertas.children[0]);
        } else if (alertas.children.length === 0) {
            alertas.parentElement.removeChild(alertas);
            clearInterval(interval);
        }
    }, 3000);
}

// Eliminar vacantes
const accionesListado = e => {
    e.preventDefault();

    // Detectar el botón con data-eliminar
    const botonEliminar = e.target.closest('[data-eliminar]');

    if (botonEliminar) {

        Swal.fire({
            title: "¿Confirmar Eliminación?",
            text: "Una vez eliminado, no se puede recuperar",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Sí, eliminar!",
            cancelButtonText: "Cancelar"
        }).then(result => {

            if (result.isConfirmed) {

                // ✔ Obtener ID correctamente del botón
                const id = botonEliminar.dataset.eliminar;

                // ✔ Construir URL completa
                const url = `${location.origin}/vacantes/eliminar/${id}`;

                axios.delete(url)
                    .then(respuesta => {
                        if(respuesta.status === 200);{
                             Swal.fire({
                                title: "Eliminado!",
                                text: respuesta.data,
                                icon: "success"
                            });
                        }

                        // Ejemplo: remover del DOM
                        e.target.parentElement.parentElement.parentElement.removeChild(e.target.parentElement.parentElement);
                    })
                }
        })
        .catch(() => {
            Swal.fire({
                type:'error',
                title: 'Hubo un error',
                text: 'No se puedo eliminar'
            })
        })

    } else if(e.target.tagName === 'A'){

        window.location.href = e.target.href;
    }
};
