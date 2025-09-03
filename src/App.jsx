import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

import { db } from "./firebaseconfig";

function App() {
  const [idUsuario, setIdUsuario] = useState("");
  const [modoEdicion, setModoEdicion] = useState(null);
  const [nombre, setNombre] = useState("");
  const [phone, setPhone] = useState("");
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const getUsuarios = async () => {
      const querySnapshot = await getDocs(collection(db, "agenda"));
      const listaUsuarios = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setUsuarios(listaUsuarios);
    };

    getUsuarios();
  }, []);

  const setUsuario = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("Falta ingresar nombre");
    } else if (!phone.trim()) {
      setError("Falta ingresar telefono");
    }

    try {
      const docRef = await addDoc(collection(db, "agenda"), {
        nombre: nombre,
        phone: phone,
      });

      //Vuelvo a mostrar la lista actualizada
      const querySnapshot = await getDocs(collection(db, "agenda"));
      const listaUsuarios = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsuarios(listaUsuarios);

      console.log("Document written with ID: ", docRef.id);
    } catch (error) {
      console.log(error);
    }
    setNombre("");
    setPhone("");
  };

  const borrarUsuario = async (id) => {
    try {
      await deleteDoc(doc(db, "agenda", id));

      //Vuelvo a mostrar la lista actualizada
      const querySnapshot = await getDocs(collection(db, "agenda"));
      const listaUsuarios = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsuarios(listaUsuarios);
    } catch (error) {
      console.log(error);
    }
  };

  const actualizarRegistro = async (id) => {
    try {
      const ref = doc(db, "agenda", id);
      const docSnap = await getDoc(ref);
      const { nombre, phone } = docSnap.data();
      setNombre(nombre);
      setPhone(phone);
      setIdUsuario(id);
      setModoEdicion(true);
    } catch (error) {
      console.log(error);
    }
  };

  const setUpdate = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("Falta ingresar nombre");
    } else if (!phone.trim()) {
      setError("Falta ingresar telefono");
    }

    const userUpdate = {
      nombre: nombre,
      phone: phone,
    };

    try {
      const ref = doc(db, "agenda", idUsuario);
      await updateDoc(ref, userUpdate);
      console.log("registro actualizado");

      //Vuelvo a mostrar la lista actualizada
      const querySnapshot = await getDocs(collection(db, "agenda"));
      const listaUsuarios = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsuarios(listaUsuarios);

      setNombre("");
      setPhone("");
      setModoEdicion(false);
      setIdUsuario(null);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col">
          <h2>Formulario de usuario</h2>
          <form
            className="form-group"
            onSubmit={modoEdicion ? setUpdate : setUsuario}
          >
            <input
              onChange={(e) => setNombre(e.target.value)}
              className="form-control"
              placeholder="Introduce el nombre"
              type="text"
              value={nombre}
            />
            <input
              onChange={(e) => setPhone(e.target.value)}
              className="form-control mt-3"
              placeholder="Introduce el número"
              type="text"
              value={phone}
            />
            {modoEdicion ? (
              <input
                type="submit"
                value="Actualizar"
                className="btn btn-info btn-block w-100 mt-3"
              />
            ) : (
              <input
                type="submit"
                value="Registrar"
                className="btn btn-dark btn-block w-100 mt-3"
              />
            )}
          </form>
          {error ? <div>{error}</div> : <span></span>}
        </div>
        <div className="col">
          <h2>Lista de tu agenda:</h2>
          <ul className="list-group">
            {usuarios.length > 0 ? (
              usuarios.map((usuario) => (
                <li
                  className="list-group-item d-flex align-items-center"
                  key={usuario.id}
                >
                  {usuario.nombre} - {usuario.phone}
                  <button
                    onClick={() => actualizarRegistro(usuario.id)}
                    className="btn btn-info ms-auto"
                  >
                    Actualizar
                  </button>
                  <button
                    className="btn btn-danger margin-left-important"
                    onClick={() => borrarUsuario(usuario.id)}
                  >
                    Eliminar
                  </button>
                </li>
              ))
            ) : (
              <li>No hay usuarios cargados</li>
            )}
          </ul>
        </div>
      </div>

      <style>
        {`
          .margin-left-important {
            margin-left: 10px !important;
          }
        `}
      </style>
    </div>
  );
}

export default App;
