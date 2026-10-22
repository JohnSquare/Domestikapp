// ==============================================
// 1. Configuración y conexión con Firebase
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// ==============================================
// Credenciales obtenidas del proyecto creado en Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAxXcckUCq8RrQ7n_LOhdqLOGX00eLCWVk",
  authDomain: "domestikapp.firebaseapp.com",
  projectId: "domestikapp",
  storageBucket: "domestikapp.firebasestorage.app",
  messagingSenderId: "292002315195",
  appId: "1:292002315195:web:b4361917e2fd6fc48d229e",
  //measurementId: "G-LJV58NM60L"
};
// Inicializacion de Firebase
const app = firebaseConfig.apiKey !== "AIzaSyAxXcckUCq8RrQ7n_LOhdqLOGX00eLCWVk" ? window.dbConfig.initializaApp(firebaseConfig) : null;
const db = app ? window.dbConfig.getFirestore(app) : null;

// ==============================================
// 1. CREDENCIALES Y MENUS BASE DE LA APP
// ==============================================
const ADMIN_USER = "admin";
const ADMIN_PASS = "1234";

//Base de datos con los menús
const menus = {
  1: {
    lunes: {comida:"Pasta con champiñones y tofu.",cena:"Pinchos morunos con ensalada de rúcula."},
    martes: {comida:"Wok de verduras, patatas y pollo.",cena:"Pizza cottage de atún."},
    miercoles: {comida:"Ensalada de lentejas y feta.",cena:"Bowl de bacalao."},
    jueves: {comida:"Cuscús de pollo al curry.",cena:"Biscotes y ensalada de atún."},
    viernes: {comida:"Ensalada de judías.",cena:"Burritos."},
    sabado: {comida:"Aún por determinar.",cena:"Aún por determinar."},
    domingo: {comida:"Aún por determinar.",cena:"Aún por determinar."}
  },
  2: {
    lunes: {comida:"Brócoli con pollo.",cena:"Salmón y trigueros."},
    martes: {comida:"Ensalada de atún.",cena:"Salteado de pollo y verduras."},
    miercoles: {comida:"Ensalada de garbanzos.",cena:"Bacalao con judías."},
    jueves: {comida:"Ensalada de pollo.",cena:"Lomo y ensalada de rúcula."},
    viernes: {comida:"Atún fresco con verduras.",cena:"Curry de pollo."},
    sabado: {comida:"Aún por determinar.",cena:"Aún por determinar."},
    domingo: {comida:"Aún por determinar.",cena:"Aún por determinar."}
  },
  3: {
    lunes: {comida:"Pollo con verduras.",cena:"Salmón con verduras."},
    martes: {comida:"Lentejas y pavo.",cena:"Brochetas de ternera y verduras"},
    miercoles: {comida:"Ensalada de garbanzos.",cena:"Merluza con verduras."},
    jueves: {comida:"Ensalada de quinoa.",cena:"Salmón con espinacas."},
    viernes: {comida:"Pollo con arroz.",cena:"Wrap mixto."},
    sabado: {comida:"Aún por determinar.",cena:"Aún por determinar."},
    domingo: {comida:"Aún por determinar.",cena:"Aún por determinar."}
  }
};
// ==============================================
// 1. REFERENCIAS AL DOM
// ==============================================
//Referencias a las 3 pantallas
const pantallaLogin = document.getElementById("pantalla-login");
const pantallaAdmin = document.getElementById("pantalla-admin");
const pantallaInvitado = document.getElementById("pantalla-invitado");

// Elementos del login
const formAdmin = document.getElementById("form-admin");
const btnInvitado = document.getElementById("btn-invitado");
const mensajeError = document.getElementById("mensaje-error");

//Elementos del gestor de recetas
const formReceta = document.getElementById("form-receta");
const contenedorRecetas = document.getElementById("contenedor-recetas");

// ==============================================
// 1. AUTENTICACIÓN Y ROL DE USUARIOS
// ==============================================

// 1. Iniciar sesión como administrador
if (formAdmin) {
  formAdmin.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("usuario-admin").value;
    const pass = document.getElementById("password-admin").value;

    if(user == ADMIN_USER && pass == ADMIN_PASS){
      localStorage.setItem("rolUsuario","admin");
      mostrarVistaSegunRol();
    }else{
      mensajeError.style.display = "block";
    }
  });
}
// 2. Iniciar sesión como Invitado
if(btnInvitado){
  btnInvitado.addEventListener("click", () => {
    localStorage.setItem("rolUsuario", "invitado");
    mostrarVistaSegunRol();
  });
}
// 3. Función para cerrar sesión
function cerrarSesion(){
  localStorage.removeItem("rolUsuario");
  mostrarLogin();
}
// 4. Control de la visibilidad de vistas
function mostrarVistaSegunRol() {
  const rol = localStorage.getItem("rolUsuario");

  pantallaLogin.classList.add("oculto");
  pantallaAdmin.classList.add("oculto");
  pantallaInvitado.classList.add("oculto");

  if (rol === "admin") {
    pantallaAdmin.classList.remove("oculto");
  }else if (rol === "invitado") {
    pantallaInvitado.classList.remove("oculto");
    cargarSemana(1); //Cargamos la Semana 1 por defecto
  }else{
    mostrarLogin();
  }
}

function mostrarLogin() {
  pantallaLogin.classList.remove("oculto");
  pantallaAdmin.classList.add("oculto");
  pantallaInvitado.classList.add("oculto");
  formAdmin.reset();
  mensajeError.style.display = "none";
}
// ==============================================
// 1. GESTIÓN DE RECETAS EN LA NUBE (FIREBASE)
// ==============================================

// Escucha activa en tiempo real de la colección 'recetas'
if (db){
  const RecetasRef = window.dbConfig.collection(db,"recetas");

  window.dbConfig.onSnapshot(RecetasRef, (snapshot) =>{
    const recetasCloud = [];
    snapshot.forEach((doc) => {
      recetasCloud.push({ id: doc.id, ...doc.data()});
    });
    renderizarRecetasCloud(recetasCloud);
  });
}
// Guardar nueva receta en Firestore
if (formReceta){
  formReceta.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nuevaReceta = {
      titulo: document.getElementById("titulo-receta").value,
      ingredientes: document.getElementById("ingredientes-receta").value,
      pasos: document.getElementById("pasos-receta").value,
      creadoEn: new Date()
    };
    if(db){
      try{
        await window.dbConfig.addDoc(window.dbConfig.collection(db, "recetas"), nuevaReceta);
        formReceta.reset();
      } catch (error) {
        console.error("Error al añadir receta:", error);
      }
    }
  });
}
// Renderizar las recetas guardadas desde Firebase
function renderizarRecetasCloud(listaRecetas){
  if (!contenedorRecetas) return;
  contenedorRecetas.innerHTML="";

  if (listaRecetas.length === 0) {
    contenedorRecetas.innerHTML = "<p>No hay recetas en la nube todavía.</p>";
    return;    
  }
  listaRecetas.forEach((receta) => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta-receta";
    tarjeta.innerHTML = `
    <h3>${receta.titulo}</h3>
    <p><strong>Ingredientes:</strong> ${receta.ingredientes}</p>
    <p><strong>Preparación:</strong> ${receta.pasos}</p>
    <button class= "btn-eliminar" onclick="eliminarRecetaCloud('${receta.id}')">Eliminar</button>
    `;
    contenedorRecetas.appendChild(tarjeta);
  });
}

//Eliminar receta en Firestone por ID de documento
async function eliminarRecetaCloud(idDoc) {
  if (db) {
    try {      
      await window.dbConfig.deleteDoc(window.dbConfig.doc(db, "recetas", idDoc));
    } catch (error) {
      console.error("Error al elimnar la receta:", error);
    }
  }
}

// ==============================================
// 1. MENU SEMANAL (INVITADOS)
// ==============================================
function cargarSemana(numSemana){
  const contenedor = document.getElementById("contenedor-dias");
  if (!contenedor) return;
  
    contenedor.innerHTML = ""; // Vacíamos el contenedor antes de dibujar
  
    const botones = document.querySelectorAll(".btn-semana");
    botones.forEach((btn, idx) => {
    btn.classList.toggle("active", idx +1 === numSemana);
  });
  
  const semana = menus[numSemana];

  // Recorremos cada día del objeto 'semana'
  for (let dia in semana){
    const datosDia = semana[dia];

    // Creamos la estructura HTML de la tarjeta para cada día
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta-dia";

    tarjeta.innerHTML= `
    <div class = "cabecera-card">
      <h3>${dia.toUpperCase()}</h3>
      <span class "badge">Completado ·</span>
    </div>
    <p><strong>Comida:</strong> ${datosDia.comida}</p>
    <p><strong>Cena:</strong> ${datosDia.cena}</p>
    `;
    tarjeta.addEventListener("click", () => {
      tarjeta.classList.toggle("hecho");
    });
    
    // Inyectamos la tarjeta dentro del contenedor
    contenedor.appendChild(tarjeta);
  }
}
// ==============================================
// 1. INICIALIZACIÓN
// ==============================================
document.addEventListener("DOMContentLoaded", () => {
  mostrarVistaSegunRol();
});

// 3. Cargamos la Semana 1 por defecto
//cargarSemana(1); 