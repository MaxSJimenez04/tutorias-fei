$(document).ready(function () {
    $('#profesoresTable').DataTable({
        "language": {
            "url": "https://cdn.datatables.net/plug-ins/1.13.5/i18n/es-MX.json",
            "emptyTable": "<div class='empty-table-message'>No hay profesores disponibles</div>",
            "zeroRecords": "No se encontraron coincidencias"
        },
        "paging": true,
        "searching": true,
        "ordering": true,
        "pageLength": 10,
        "autoWidth": true,
        "responsive": true,
        "dom": '<"top-left"l><"top-right"f><"top-left"B>t<"bottom-left"i><"bottom-right"p>r',
        "buttons": [
            {
                extend: 'collection',
                className: 'custom-html-collection',
                buttons: [
                    '<h3> == Exportar</h3>',
                    'pdf',
                    'print',
                    'excel',
                    'copy',
                    '<h3 class="not-top-heading"> == Visibilidad de columnas</h3>',
                    'colvis'
                ]
            }
        ]
    });

    function confirmDelete(idTutor, csrfToken) {
        Swal.fire({
            title: '¿Estás seguro de eliminar este registro?',
            text: "No podrás revertir esta acción.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#28AD56',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    type: "POST",
                    url: "eliminarProfesor.php",
                    data: {
                        idTutor: idTutor,
                        csrf_token: csrfToken
                    },
                    dataType: 'json',
                    error: function () {
                        Swal.fire({
                            title: '¡Oh no!',
                            text: 'Ha ocurrido un error, intente de nuevo, por favor.',
                            icon: 'error',
                            showConfirmButton: false,
                            timer: 3500
                        });
                    },
                    success: function (response) {
                        if (response.status === 'success') {
                            Swal.fire({
                                title: '¡Registro eliminado!',
                                text: response.message,
                                icon: 'success',
                                showConfirmButton: false,
                                timer: 3500
                            }).then(() => {
                                location.reload();
                            });
                        } else {
                            Swal.fire({
                                title: 'Error',
                                text: response.message,
                                icon: 'error',
                                showConfirmButton: false,
                                timer: 3500
                            });
                        }
                    }
                });
            }
        });
    }

    function editTutor(idTutor) {
        var form = $('<form>', {
            'method': 'POST',
            'action': 'editarProfesor.php'
        }).append($('<input>', {
            'type': 'hidden',
            'name': 'idTutor',
            'value': idTutor
        }));
        $('body').append(form);
        form.submit();
    }

    $(document).on('click', '#btnPrograms', function () {
        const carreras = $(this).data('carreras') || [];
        
        let filasTabla = '';
        if (carreras.length > 0) {
            carreras.forEach(c => {
                filasTabla += `
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;"><strong>${c.idCarrera}</strong></td>
                        <td style="padding: 8px; border: 1px solid #ddd; text-align: left;">${c.carrera}</td>
                    </tr>`;
            });
        } else {
            filasTabla = '<tr><td colspan="2" style="padding: 8px;">No hay carreras registradas.</td></tr>';
        }

        Swal.fire({
            title: 'Catálogo de ID por Carrera',
            html: `
                <small>En el archivo CSV de profesores, en el campo de "ID CARRERA", debe ir el ID de la carrera
                 en base a la siguiente tabla</small>
                <div style="max-height: 300px; overflow-y: auto; margin-top: 10px;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                        <thead>
                            <tr style="background-color: #17a2b8; color: white;">
                                <th style="padding: 8px; border: 1px solid #ddd; width: 25%;">ID</th>
                                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Carrera</th>
                            </tr>
                        </thead>
                        <tbody>${filasTabla}</tbody>
                    </table>
                </div>`,
            icon: 'info',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#17a2b8',
            width: '550px'
        });
    });

    $(document).on('click', '.delete', function () {
        var idTutor = $(this).data('id-tutor');
        var csrfToken = $(this).data('csrf-token');
        confirmDelete(idTutor, csrfToken);
    });

    $(document).on('click', '.edit', function () {
        var idTutor = $(this).data('id-tutor');
        editTutor(idTutor);
    });

    $("#csv_docentes").on("change", function (){
        const archivo = this.files[0];
        const LIMITE_MB = 1
        const LIMITE_BYTES = 1024 * 1024;
        if (archivo) {
            const extensionesPermitidas = ['pdf','doc','docx','xls','xlsx'];
            const extension = archivo.name.split('.').pop().toLowerCase();
            if (!extensionesPermitidas.includes(extension)) {
                Swal.fire({
                    title: "Archivo no válido",
                    text: "Extensiones de archivo permitidas: .pdf, .doc, .docx, .xls, .xlsx",
                    icon: "error",
                    showConfirmButton: true,
                });
                $(this).val('');
            }

            if (archivo.size > LIMITE_BYTES) {
                Swal.fire({
                    title: "Archivo muy grande",
                    text: "El tamaño del archivo debe máximo de 1MB",
                    icon: "error",
                    showConfirmButton: true,
                });
                $(this).val('');
            }
        }
        
    })
});