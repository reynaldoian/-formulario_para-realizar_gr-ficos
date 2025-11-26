let salesChart = null;

// Datos predefinidos
const predefinedData = {
    monthly: {
        labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
        values: [12000, 19000, 30000, 25000, 22000, 30000, 28000, 35000, 32000, 38000, 40000, 45000],
        datasetName: 'Ventas Mensuales 2023',
        chartType: 'line'
    },
    quarterly: {
        labels: ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023'],
        values: [61000, 77000, 95000, 123000],
        datasetName: 'Ventas Trimestrales',
        chartType: 'bar'
    },
    product: {
        labels: ['Laptops', 'Smartphones', 'Tablets', 'Accesorios', 'Software'],
        values: [85000, 120000, 45000, 32000, 28000],
        datasetName: 'Ventas por Producto',
        chartType: 'pie'
    },
    region: {
        labels: ['Norte', 'Sur', 'Este', 'Oeste', 'Central'],
        values: [95000, 87000, 72000, 105000, 68000],
        datasetName: 'Ventas por Región',
        chartType: 'doughnut'
    }
};

// Inicializar con datos predefinidos al cargar la ventana
window.onload = function() {
    updatePredefinedData();
    generateChart();
};

function switchTab(tabName) {
    // Actualizar pestañas
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    // Usamos 'event.currentTarget' en lugar de 'event.target' para mayor robustez
    // Sin embargo, si la función se llama directamente en el HTML, 'event.target' es más fácil de usar. 
    // Mantenemos 'event.target' como en el original, asumiendo un HTML simple.
    event.target.classList.add('active');
    
    // Actualizar contenido
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

function updatePredefinedData() {
    const selectedData = document.getElementById('dataSet').value;
    const data = predefinedData[selectedData];
    
    document.getElementById('chartType').value = data.chartType;
    document.getElementById('labels').value = data.labels.join(', ');
    document.getElementById('values').value = data.values.join(', ');
    document.getElementById('datasetName').value = data.datasetName;
}

function generateChart() {
    const activeTab = document.querySelector('.tab.active').textContent;
    let labels, values, datasetName, chartType;
    
    if (activeTab === 'Datos Predefinidos') {
        const selectedData = document.getElementById('dataSet').value;
        const data = predefinedData[selectedData];
        
        labels = data.labels;
        values = data.values;
        datasetName = data.datasetName;
        chartType = data.chartType;
    } else {
        // Obtener datos personalizados
        labels = document.getElementById('labels').value.split(',').map(label => label.trim());
        values = document.getElementById('values').value.split(',').map(value => parseFloat(value.trim()));
        datasetName = document.getElementById('datasetName').value || 'Datos Personalizados';
        chartType = document.getElementById('chartType').value;
    }
    
    // Validar datos
    if (labels.length === 0 || values.length === 0 || labels.length !== values.length) {
        showNotification('Por favor, ingrese datos válidos. Las etiquetas y los valores deben tener la misma cantidad de elementos.', 'error');
        return;
    }
    
    // Obtener color
    const chartColor = document.getElementById('chartColor').value;
    
    // Generar colores para el gráfico
    const colors = generateColors(chartColor, labels.length);
    
    // Destruir gráfico anterior si existe
    if (salesChart) {
        salesChart.destroy();
    }
    
    // Crear nuevo gráfico
    const ctx = document.getElementById('salesChart').getContext('2d');
    salesChart = new Chart(ctx, {
        type: chartType,
        data: {
            labels: labels,
            datasets: [{
                label: datasetName,
                data: values,
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderWidth: 1,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: chartType === 'pie' || chartType === 'doughnut' ? 'right' : 'top',
                },
                title: {
                    display: true,
                    text: datasetName
                }
            },
            // Deshabilitar ejes Y y X para gráficos circulares, donut, radar y polarArea
            scales: chartType === 'pie' || chartType === 'doughnut' || chartType === 'radar' || chartType === 'polarArea' ? {} : {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
    
    // Actualizar estadísticas
    updateStatistics(values);
    
    showNotification('Gráfico generado correctamente', 'success');
}

function generateColors(baseColor, count) {
    const colors = {
        background: [],
        border: []
    };
    
    // Convertir hex a RGB
    const r = parseInt(baseColor.substr(1, 2), 16);
    const g = parseInt(baseColor.substr(3, 2), 16);
    const b = parseInt(baseColor.substr(5, 2), 16);
    
    for (let i = 0; i < count; i++) {
        // Lógica de color original: variar el tono y transparencia para cada elemento
        const factor = 0.7 + (0.3 * (i / count));
        colors.background.push(`rgba(${r}, ${g}, ${b}, ${0.2 + (0.5 * (i / count))})`);
        colors.border.push(`rgba(${r}, ${g}, ${b}, ${factor})`);
    }
    
    return colors;
}

function updateStatistics(values) {
    const total = values.reduce((sum, value) => sum + value, 0);
    const avg = total / (values.length || 1); // Evitar división por cero
    const max = Math.max(...values);
    const min = Math.min(...values);
    
    document.getElementById('totalValue').textContent = '$' + total.toLocaleString();
    document.getElementById('avgValue').textContent = '$' + Math.round(avg).toLocaleString();
    document.getElementById('maxValue').textContent = '$' + max.toLocaleString();
    document.getElementById('minValue').textContent = '$' + min.toLocaleString();
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'notification ' + type;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}