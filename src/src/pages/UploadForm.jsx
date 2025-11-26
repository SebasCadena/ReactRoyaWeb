import React, { useState } from "react";
import axios from "axios";

const UploadForm = () => {
    const [image, setImage] = useState(null);
    const [response, setResponse] = useState("");

    const handleFileChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) return alert("Selecciona una imagen primero");

        const formData = new FormData();
        formData.append("file", image);

        try {
            const res = await axios.post("http://127.0.0.1:8000/upload-image/", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setResponse(res.data.message);
        } catch (err) {
            console.error(err);
            setResponse("Error al subir la imagen");
        }
    };

    return (
        <div className="p-4">
            <form onSubmit={handleSubmit}>
                <input type="file" accept="image/*" onChange={handleFileChange} />
                <button type="submit" className="ml-2 px-4 py-2 bg-blue-500 text-white rounded">
                    Subir
                </button>
            </form>
            {response && <p className="mt-4">{response}</p>}
        </div>
    );
};

export default UploadForm;
