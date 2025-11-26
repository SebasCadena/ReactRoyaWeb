import { useState } from "react";

function App() {
  const [originalImg, setOriginalImg] = useState(null);
  const [segmentedImg, setSegmentedImg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  //const [apiUrl] = useState('http://18.119.105.227:8000'); // Reemplaza con la IP de tu VM
  const [apiUrl] = useState("https://3a9298e0c474.ngrok-free.app");
  //const [apiUrl] = useState('localhost:8000');

  const [error, setError] = useState(null);

  const [analisisRoyaIndividual, setAnalisisRoyaIndividual] = useState(null);

  const [resultadosRoya, setResultadosRoya] = useState(null);

  const [results, setResults] = useState([]);

  const resizeImage = (file, maxWidth) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = maxWidth / img.width;
          canvas.width = maxWidth;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(resolve, file.type);
        };
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSegment = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Verifica tamaño
    //if (file.size > 2 * 1024 * 1024) {
    //    alert("La imagen es demasiado grande (máx 2MB)");
    //    return;
    //}

    setError(null);
    setOriginalImg(URL.createObjectURL(file));
    setIsLoading(true);

    try {
      // Redimensionar imagen si es muy grande (opcional)
      const resizedFile = await resizeImage(file, 1024);

      const formData = new FormData();
      formData.append("file", resizedFile || file);
      formData.append("filename", file.name);

      console.log("🔄 Enviando imagen al servidor...");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // Timeout de 60 segundos

      /*const response = await fetch(`${apiUrl}/segment-leaf`, {
                method: 'POST',
                body: formData,
                signal: controller.signal,
                headers: {
                    'Accept': 'image/png'
                }
            });*/
      const response = await fetch(`${apiUrl}/segment-leaf`, {
        method: "POST",
        headers: {
          Accept: "image/png",
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error del servidor: ${errorText}`);
      }

      const blob = await response.blob();
      setSegmentedImg(URL.createObjectURL(blob));
      console.log("✅ Imagen segmentada recibida");
    } catch (error) {
      console.error("📛 Error en la solicitud:", error);
      setError(error.message);
      alert(`Error al procesar la imagen: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMultipleUpload = async (event) => {
    const files = event.target.files;
    if (!files.length) return;

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("files", files[i]);
        console.log(`Añadiendo archivo: ${files[i].name}`); // Log para debugging
      }

      console.log("Iniciando petición al servidor..."); // Log para debugging
      /*const response = await fetch("http://18.119.105.227:8000/process-multiple-images", {
                method: "POST",
                body: formData,
            });*/
      const response = await fetch(`${apiUrl}/process-multiple-images`, {
        method: "POST",
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.statusText}`);
      }

      const data = await response.json();

      console.log("Datos recibidos:", data); // Log para debugging
      console.error("Error detallado:", error); // Log más detallado
      setResults(data.resultados);
    } catch (error) {
      console.error("Error al procesar múltiples imágenes:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoyaAnalysis = async () => {
    try {
      setIsLoading(true); // Asumiendo que tienes un estado para manejar la carga
      setError(null); // Asumiendo que tienes un estado para manejar errores

      console.log("Iniciando análisis de roya...");
      /*const response = await fetch("http://18.119.105.227:8000/run-roya-analysis", {
                method: "GET",
                headers: {
                    'Accept': 'application/json',
                },
            });*/
      const response = await fetch(`${apiUrl}/run-roya-analysis`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Error al ejecutar el análisis de roya"
        );
      }

      console.log("Resultados del análisis:", data);

      // Maneja los resultados según tu necesidad
      if (data.status === "success") {
        // Aquí puedes hacer algo con data.resultados
        // Por ejemplo, guardarlos en un estado
        setResultadosRoya(data.resultados);

        // Opcional: Mostrar un mensaje de éxito
        alert("Análisis de roya completado con éxito");
      }
    } catch (error) {
      console.error("Error en el análisis de roya:", error);
      setError(error.message || "Error al procesar el análisis de roya");
    } finally {
      setIsLoading(false);
    }
  };

  const checkApiStatus = async () => {
    try {
      setIsLoading(true); // Asumiendo que ya tienes este estado
      setError(null);

      /*const response = await fetch("http://18.119.105.227:8000/", {
                method: "GET",
                headers: {
                    'Accept': 'application/json',
                },
            });*/
      const response = await fetch(`${apiUrl}/`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Error al verificar el estado de la API");
      }

      // Mostrar el estado en un alert estilizado usando un div personalizado
      const statusDiv = document.createElement("div");
      statusDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: ${
                  data.status === "API activa" ? "#4CAF50" : "#f44336"
                };
                color: white;
                padding: 16px;
                border-radius: 8px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
            ">
                <div style="font-weight: bold; margin-bottom: 8px;">
                    Estado de la API
                </div>
                <div style="margin-bottom: 4px;">
                    Status: ${data.status}
                </div>
                <div>
                    Modelo: ${data.modelo}
                </div>
            </div>
        `;

      document.body.appendChild(statusDiv);

      // Remover el div después de 3 segundos
      setTimeout(() => {
        statusDiv.firstChild.style.animation = "slideOut 0.3s ease-in";
        setTimeout(() => {
          document.body.removeChild(statusDiv);
        }, 300);
      }, 3000);

      // Agregar estilos de animación
      const style = document.createElement("style");
      style.innerHTML = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
      document.head.appendChild(style);
    } catch (error) {
      console.error("Error verificando el estado de la API:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAllFiles = async () => {
    // Mostrar confirmación antes de eliminar
    const confirmacion = window.confirm(
      "⚠️ ¿Estás seguro de que deseas eliminar TODOS los archivos?\n\n" +
        "Esta acción NO se puede deshacer."
    );

    if (!confirmacion) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log("Iniciando limpieza de archivos...");

      const response = await fetch(`${apiUrl}/clear-all-files`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || "Error al limpiar archivos");
      }

      console.log("Resultado de la limpieza:", data);

      // Mostrar resultado exitoso
      alert(
        `✅ ${data.mensaje}\nArchivos eliminados: ${
          data.archivos_eliminados || 0
        }`
      );

      // Limpiar las imágenes mostradas en la interfaz si la limpieza fue exitosa
      if (data.status === "success" || data.status === "partial_success") {
        setOriginalImg(null);
        setSegmentedImg(null);
        setResults([]);
        setResultadosRoya(null);
      }
    } catch (error) {
      console.error("Error al limpiar archivos:", error);
      setError(error.message || "Error al procesar la limpieza de archivos");
      alert(`❌ Error al limpiar archivos: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeImage = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Verificar que sea una imagen
    if (!file.type.startsWith("image/")) {
      alert("❌ Por favor selecciona solo archivos de imagen");
      return;
    }

    setError(null);
    setAnalisisRoyaIndividual(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      console.log(`🔄 Analizando roya en imagen: ${file.name}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000); // Timeout de 2 minutos

      const response = await fetch(`${apiUrl}/analyze-image`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || "Error al analizar la imagen");
      }

      console.log("Resultado del análisis:", data);

      // Guardar los resultados
      setAnalisisRoyaIndividual({
        ...data,
        nombreArchivo: file.name,
        fechaAnalisis: new Date().toLocaleString(),
      });

      // Mostrar notificación de resultado
      const porcentaje = data.porcentaje_roya;
      const emoji = porcentaje > 30 ? "🔴" : porcentaje > 10 ? "🟡" : "🟢";
      const mensaje = `${emoji} Análisis completado\nRoya detectada: ${porcentaje.toFixed(
        2
      )}%`;

      alert(mensaje);
    } catch (error) {
      if (error.name === "AbortError") {
        console.error("❌ Timeout en análisis de imagen");
        setError(
          "Tiempo de espera agotado. La imagen puede ser muy grande o el servidor está ocupado."
        );
      } else {
        console.error("❌ Error en análisis de imagen:", error);
        setError(error.message || "Error al procesar la imagen");
      }
      alert(`❌ Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "1200px",
        margin: "0 auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1 style={{ color: "#2c3e50", textAlign: "center" }}>
        Segmentación de Hojas de Café
      </h1>

      {/* Botón para descargar el APK */}
      <a
        href="https://drive.google.com/uc?export=download&id=1SzBqBJXJHKMJ9kaJlQ7izzULO2I_w_ii"
        download
        style={{
          padding: "10px 20px",
          backgroundColor: "#8e44ad",
          color: "white",
          borderRadius: "5px",
          textDecoration: "none",
          fontWeight: "bold",
          margin: "10px 0",
          display: "inline-block",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          transition: "all 0.3s ease",
        }}
      >
        📱 Descargar App Android (.apk)
      </a>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          marginTop: "30px",
        }}
      >
        <label
          style={{
            padding: "10px 20px",
            backgroundColor: "#3498db",
            color: "white",
            borderRadius: "5px",
            cursor: "pointer",
            textAlign: "center",
            opacity: isLoading ? 0.7 : 1,
            pointerEvents: isLoading ? "none" : "auto",
          }}
        >
          {isLoading ? "Procesando..." : "Seleccionar Imagen"}
          <input
            type="file"
            accept="image/*"
            onChange={handleSegment}
            disabled={isLoading}
            style={{ display: "none" }}
          />
        </label>

        <label
          style={{
            padding: "10px 20px",
            backgroundColor: "#e67e22",
            color: "white",
            borderRadius: "5px",
            cursor: "pointer",
            textAlign: "center",
            opacity: isLoading ? 0.7 : 1,
            pointerEvents: isLoading ? "none" : "auto",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 0a8 8 0 100 16A8 8 0 008 0zM7 4a1 1 0 112 0v4a1 1 0 11-2 0V4zm1 8a1 1 0 100-2 1 1 0 000 2z"
              fill="currentColor"
            />
          </svg>
          {isLoading
            ? "Analizando Roya..."
            : "Analizar Roya en Imagen Individual"}
          <input
            type="file"
            accept="image/*"
            onChange={handleAnalyzeImage}
            disabled={isLoading}
            style={{ display: "none" }}
          />
        </label>

        {error && (
          <div
            style={{
              color: "#e74c3c",
              padding: "10px",
              border: "1px solid #e74c3c",
              borderRadius: "5px",
            }}
          >
            Error: {error}
          </div>
        )}

        {/* Mostrar resultados del análisis individual de roya */}
        {analisisRoyaIndividual && (
          <div
            style={{
              width: "100%",
              maxWidth: "600px",
              margin: "20px 0",
              padding: "20px",
              backgroundColor: "#f8f9fa",
              borderRadius: "10px",
              border: "1px solid #dee2e6",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h3
              style={{
                textAlign: "center",
                color: "#2c3e50",
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
              }}
            >
              🔬 Análisis Individual de Roya
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "15px",
                marginBottom: "15px",
              }}
            >
              <div>
                <strong>📁 Archivo:</strong>
                <p style={{ margin: "5px 0", wordBreak: "break-word" }}>
                  {analisisRoyaIndividual.nombreArchivo}
                </p>
              </div>
              <div>
                <strong>📅 Fecha:</strong>
                <p style={{ margin: "5px 0" }}>
                  {analisisRoyaIndividual.fechaAnalisis}
                </p>
              </div>
            </div>

            <div
              style={{
                textAlign: "center",
                padding: "20px",
                backgroundColor:
                  analisisRoyaIndividual.porcentaje_roya > 30
                    ? "#ffebee"
                    : analisisRoyaIndividual.porcentaje_roya > 10
                    ? "#fff3e0"
                    : "#e8f5e8",
                borderRadius: "8px",
                marginBottom: "15px",
              }}
            >
              <div
                style={{
                  fontSize: "48px",
                  marginBottom: "10px",
                }}
              >
                {analisisRoyaIndividual.porcentaje_roya > 30
                  ? "🔴"
                  : analisisRoyaIndividual.porcentaje_roya > 10
                  ? "🟡"
                  : "🟢"}
              </div>
              <div
                style={{
                  fontSize: "32px",
                  fontWeight: "bold",
                  color:
                    analisisRoyaIndividual.porcentaje_roya > 30
                      ? "#d32f2f"
                      : analisisRoyaIndividual.porcentaje_roya > 10
                      ? "#f57c00"
                      : "#388e3c",
                }}
              >
                {analisisRoyaIndividual.porcentaje_roya.toFixed(2)}%
              </div>
              <div
                style={{
                  fontSize: "14px",
                  color: "#666",
                  marginTop: "5px",
                }}
              >
                Porcentaje de Roya Detectado
              </div>
            </div>

            {analisisRoyaIndividual.detalles && (
              <div
                style={{
                  backgroundColor: "white",
                  padding: "15px",
                  borderRadius: "8px",
                  border: "1px solid #e0e0e0",
                }}
              >
                <h4 style={{ margin: "0 0 10px 0", color: "#2c3e50" }}>
                  📊 Detalles del Análisis:
                </h4>
                <div style={{ fontSize: "14px", lineHeight: "1.6" }}>
                  <p>
                    <strong>🎯 Área total analizada:</strong>{" "}
                    {analisisRoyaIndividual.detalles.area_total_pixeles?.toLocaleString() ||
                      "N/A"}{" "}
                    píxeles
                  </p>
                  <p>
                    <strong>🦠 Área con roya:</strong>{" "}
                    {analisisRoyaIndividual.detalles.area_roya_pixeles?.toLocaleString() ||
                      "N/A"}{" "}
                    píxeles
                  </p>
                  <p>
                    <strong>📈 Estado:</strong>
                    <span
                      style={{
                        marginLeft: "8px",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        backgroundColor:
                          analisisRoyaIndividual.status === "success"
                            ? "#4caf50"
                            : "#f44336",
                        color: "white",
                        fontSize: "12px",
                      }}
                    >
                      {analisisRoyaIndividual.status === "success"
                        ? "Exitoso"
                        : "Error"}
                    </span>
                  </p>
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: "15px",
                padding: "10px",
                backgroundColor: "#e3f2fd",
                borderRadius: "6px",
                fontSize: "12px",
                color: "#1976d2",
              }}
            >
              💡 <strong>Interpretación:</strong>
              {analisisRoyaIndividual.porcentaje_roya > 30
                ? " Nivel alto de roya detectado. Se recomienda tratamiento inmediato."
                : analisisRoyaIndividual.porcentaje_roya > 10
                ? " Nivel moderado de roya. Monitorear y considerar tratamiento preventivo."
                : " Nivel bajo o sin roya detectada. Hoja en buen estado."}
            </div>
          </div>
        )}

        {/* Botón para múltiples imágenes */}
        <label
          style={{
            padding: "10px 20px",
            backgroundColor: "#2ecc71",
            color: "white",
            borderRadius: "5px",
            cursor: "pointer",
            textAlign: "center",
            opacity: isLoading ? 0.7 : 1,
            pointerEvents: isLoading ? "none" : "auto",
          }}
        >
          {isLoading ? "Procesando..." : "Procesar Múltiples Imágenes"}
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleMultipleUpload}
            disabled={isLoading}
            style={{ display: "none" }}
          />
        </label>

        {error && (
          <div
            style={{
              color: "#e74c3c",
              padding: "10px",
              border: "1px solid #e74c3c",
              borderRadius: "5px",
            }}
          >
            Error: {error}
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "30px",
            marginTop: "20px",
          }}
        >
          {originalImg && (
            <div style={{ textAlign: "center" }}>
              <h3 style={{ color: "#2c3e50" }}>Imagen Original</h3>
              <img
                src={originalImg}
                alt="Original"
                style={{
                  width: "100%",
                  maxWidth: "400px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
              />
            </div>
          )}

          {segmentedImg && (
            <div style={{ textAlign: "center" }}>
              <h3 style={{ color: "#2c3e50" }}>Imagen Segmentada</h3>
              <img
                src={segmentedImg}
                alt="Segmentada"
                style={{
                  width: "100%",
                  maxWidth: "400px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
              />
            </div>
          )}
        </div>

        {isLoading && (
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div className="spinner"></div>
            <p style={{ color: "#7f8c8d" }}>
              Procesando imagen, por favor espere...
            </p>
          </div>
        )}

        {/* Resultados de múltiples imágenes */}
        {results.length > 0 && (
          <div style={{ width: "100%", marginTop: "30px" }}>
            <h2 style={{ textAlign: "center", color: "#2c3e50" }}>
              Resultados de Procesamiento Múltiple
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "20px",
                padding: "20px",
              }}
            >
              {results.map((result, index) => (
                <div
                  key={index}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    padding: "15px",
                    textAlign: "center",
                  }}
                >
                  <h3 style={{ color: "#34495e" }}>{result.filename}</h3>
                  <img
                    src={`data:image/png;base64,${result.imagen_segmentada_base64}`}
                    alt={`Segmentada ${result.filename}`}
                    style={{
                      width: "100%",
                      maxWidth: "300px",
                      borderRadius: "4px",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={checkApiStatus}
          disabled={isLoading}
          style={{
            padding: "10px 20px",
            backgroundColor: "#2196F3",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: isLoading ? "not-allowed" : "pointer",
            margin: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#1976D2")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#2196F3")
          }
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ marginRight: "4px" }}
          >
            <path
              d="M8 15A7 7 0 108 1a7 7 0 000 14zM8 4v4m0 2h.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {isLoading ? "Verificando..." : "Verificar Estado API"}
        </button>

        <button
          onClick={handleClearAllFiles}
          disabled={isLoading}
          style={{
            padding: "10px 20px",
            backgroundColor: isLoading ? "#cccccc" : "#e74c3c",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: isLoading ? "not-allowed" : "pointer",
            margin: "10px 0",
          }}
        >
          {isLoading ? "Limpiando..." : "Limpiar Todos los Archivos"}
        </button>

        <button
          onClick={handleRoyaAnalysis}
          disabled={isLoading}
          style={{
            padding: "10px 20px",
            backgroundColor: isLoading ? "#cccccc" : "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: isLoading ? "not-allowed" : "pointer",
            margin: "10px 0",
          }}
        >
          {isLoading ? "Procesando..." : "Ejecutar Análisis de Roya"}
        </button>

        {/* Mostrar error si existe */}
        {error && (
          <div
            style={{
              color: "#e74c3c",
              padding: "10px",
              margin: "10px 0",
              backgroundColor: "#fceaea",
              border: "1px solid #e74c3c",
              borderRadius: "5px",
            }}
          >
            {error}
          </div>
        )}

        {/* Mostrar resultados si existen */}
        {resultadosRoya && (
          <div
            style={{
              margin: "20px 0",
              padding: "15px",
              backgroundColor: "#f8f9fa",
              borderRadius: "5px",
              border: "1px solid #dee2e6",
            }}
          >
            <h3>Resultados del Análisis:</h3>
            <pre style={{ whiteSpace: "pre-wrap" }}>
              {JSON.stringify(resultadosRoya, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
