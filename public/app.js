/**
 * Lógica del frontend para predicción de calidad de vino
 * - Validación de tipos y rangos
 * - Envío asíncrono al backend
 * - Manejo de respuesta y errores
 * 
 * ⚠️  Este archivo NO fue modificado. Toda la lógica de negocio permanece intacta.
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('predictionForm');
  const resultSection = document.getElementById('result');
  const errorSection = document.getElementById('error');
  const submitBtn = document.getElementById('submitBtn');
  const qualityValue = document.getElementById('qualityValue');
  const interpretationText = document.getElementById('interpretationText');

  // Rango de validación por campo (contrato de datos)
  const FIELD_RANGES = {
    fixed_acidity:        { min: 0,   max: 15  },
    volatile_acidity:     { min: 0,   max: 2   },
    citric_acid:          { min: 0,   max: 2   },
    residual_sugar:       { min: 0,   max: 20  },
    chlorides:            { min: 0,   max: 1   },
    free_sulfur_dioxide:  { min: 0,   max: 100 },
    total_sulfur_dioxide: { min: 0,   max: 300 },
    density:              { min: 0.9, max: 1.1 },
    pH:                   { min: 0,   max: 14  },
    sulphates:            { min: 0,   max: 2   },
    alcohol:              { min: 8,   max: 15  }
  };

  /**
   * Valida y convierte un valor a float con rangos
   */
  function validateField(name, value) {
    const num = parseFloat(value);
    if (isNaN(num)) {
      throw new Error(`${name} debe ser un número válido`);
    }
    const range = FIELD_RANGES[name];
    if (num < range.min || num > range.max) {
      throw new Error(`${name} debe estar entre ${range.min} y ${range.max}`);
    }
    return num;
  }

  /**
   * Colecta y valida todos los campos del formulario
   */
  function collectFormData() {
    const data = {};
    for (const [name, range] of Object.entries(FIELD_RANGES)) {
      const input = form.elements[name];
      const rawValue = input.value.trim();
      if (!rawValue) {
        throw new Error(`El campo "${input.labels[0]?.textContent || name}" es requerido`);
      }
      data[name] = validateField(name, rawValue);
    }
    return data;
  }

  /**
   * Envía datos al backend y maneja respuesta
   */
  async function submitPrediction(features) {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(features)
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Error en la predicción');
      }
      return result.data;
    } catch (error) {
      console.error('Error en fetch:', error);
      throw error;
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  }

  /**
   * Muestra resultado exitoso
   */
  function showResult(data) {
    qualityValue.textContent = data.quality;
    interpretationText.textContent = data.interpretation;

    // Mantener form visible en el dashboard (panel izquierdo)
    // Solo mostrar sección de resultado (panel derecho)
    resultSection.hidden = false;
    errorSection.hidden = true;
  }

  /**
   * Muestra mensaje de error
   */
  function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    resultSection.hidden = true;
    errorSection.hidden = false;
  }

  /**
   * Reinicia el formulario para nueva predicción
   */
  function resetForm() {
    form.reset();
    resultSection.hidden = true;
    errorSection.hidden = true;
  }

  // Event Listeners
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const features = collectFormData();
      const data = await submitPrediction(features);
      showResult(data);
    } catch (error) {
      showError(error.message);
    }
  });

  document.getElementById('newPredictionBtn').addEventListener('click', resetForm);
  document.getElementById('retryBtn').addEventListener('click', resetForm);

  // Validación en tiempo real (opcional)
  form.addEventListener('input', (e) => {
    if (e.target.tagName === 'INPUT') {
      e.target.setCustomValidity('');
    }
  });
});
