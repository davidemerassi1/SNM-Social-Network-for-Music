logged_user = JSON.parse(localStorage.getItem("user"))
if (logged_user == null) {
  //accesso non effettuato
  location.href = "login.html"
}
if (logged_user!=null && !logged_user.hasOwnProperty("genres")) {
  //primo accesso
  location.href = "selezione_iniziale.html"
}

function logout() {
  localStorage.removeItem("user")
  location.reload()
}

async function getToken() {
  if (localStorage.getItem("token") == null || JSON.parse(localStorage.getItem("token")).expiry < new Date()) {
    await fetch("http://127.0.0.1:3100/token")
      .then((response) => response.json())
      .then((tokenResponse) => {
        console.log(tokenResponse)
        var token = {
          "key": tokenResponse.key,
          "expiry": tokenResponse.expiry
        }
        localStorage.setItem("token", JSON.stringify(token))
      })
  }
  console.log(localStorage.getItem("token"))
  return JSON.parse(localStorage.getItem("token")).key
}

function time_to_string(ms) {
  let seconds = parseInt(ms / 1000);
  let minutes = parseInt(seconds / 60);
  seconds = seconds % 60;
  return minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
}

async function getData() {
  var token = await getToken()
  document.getElementById("userdata-body").innerHTML = "Caricamento..."
  fetch("http://127.0.0.1:3100/users/" + JSON.parse(localStorage.getItem("user"))._id)
    .then(response => response.json())
    .then(data => {
      console.log(data)
      var s = ` <div class='d-none alert alert-success bg-success text-center rounded-5 text-light fw-bold mb-4' id="alert">Aggiornato</div>
                <div class="input-group mb-3">
                  <span class="input-group-text w-25">Nome: </span>
                  <input type="text" id="nome" class="form-control" value="${data.nome}" required />
                </div>
                <div class="input-group mb-3">
                  <span class="input-group-text w-25">Cognome: </span>
                  <input type="text" id="cognome" class="form-control" value="${data.cognome}" required />
                </div>
                <div class="input-group mb-3">
                  <span class="input-group-text w-25">Username: </span>
                  <input type="text" id="username" class="form-control" value="${data.username}" required />
                </div>
                <div class="input-group mb-3">
                  <span class="input-group-text w-25">Email: </span>
                  <input type="text" id="email" class="form-control" value="${data.email}" required />
                </div>
                <div class="input-group mb-3">
                  <span class="input-group-text w-25">Data nascita: </span>
                  <input type="date" id="datanasc" class="form-control" value="${data.date}" required />
                </div>
                <div class="mt-4">
                  <h5>I tuoi generi preferiti</h5>
                  <ul class="list-group m-2 mx-5" style="max-height: 180px; overflow-y:scroll;" id="genres">Caricamento...</ul>
                </div>
                <div class="mt-4 mb-3">
                  <h5>Modifica password</h3>
                  <div class="input-group mb-3">
                    <span class="input-group-text w-25">Vecchia p.: </span>
                    <input type="password" id="vecchia-p" class="form-control" required />
                  </div>
                  <div class="input-group mb-3">
                    <span class="input-group-text w-25">Nuova p.: </span>
                    <input type="password" id="nuova-p" class="form-control" required />
                  </div>
                  <div class="input-group mb-3">
                    <span class="input-group-text w-25">Conferma p.: </span>
                    <input type="password" id="conferma-p" class="form-control" required />
                  </div>
                </div>
                <div class="text-center p-2">
                  <input type="button" class="btn btn-danger text-light fw-bold rounded-5" value="Elimina account" onclick="delete_account()"></input>
                </div>`
      document.getElementById("userdata-body").innerHTML = s

      fetch("https://api.spotify.com/v1/recommendations/available-genre-seeds", {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token,
        },
      })
        .then(response => response.json())
        .then(genres => {
          fetch("http://127.0.0.1:3100/favourite_genres/" + JSON.parse(localStorage.getItem("user"))._id)
            .then(response => response.json())
            .then(favourite_genres => {
              var d = document.getElementById("genres");
              d.innerHTML = ""
              console.log(favourite_genres)
              for (var i = 0; i < genres.genres.length; i++) {
                var li = document.createElement("li")
                li.classList.add("list-group-item")
                li.id = "genre-" + i
                var cb = document.createElement("input")
                cb.type = "checkbox"
                cb.value = genres.genres[i]
                cb.id = "checkbox-" + i
                cb.name = "generi-selezionati"
                cb.classList.add("d-none")
                cb.classList.add("me-1")
                cb.setAttribute("onchange", "seleziona(" + i + ")")
                var l = document.createElement("label")
                l.htmlFor = "checkbox-" + i
                l.id = "label-" + i
                li.innerHTML = genres.genres[i]
                l.classList.add("form-check-label")
                l.appendChild(li)
                li.appendChild(cb)
                d.appendChild(l)
                if (favourite_genres.includes(genres.genres[i])) {
                  cb.checked = true
                  li.classList.add("active")
                }
              }
            })
        })
    })
}

function seleziona(i) {
  if (document.getElementById("checkbox-" + i).checked)
    document.getElementById("genre-" + i).classList.add("active")
  else
    document.getElementById("genre-" + i).classList.remove("active")
}

function aggiorna_dati() {
  var validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-.]+\.[a-zA-Z]+$/;
  var email = document.getElementById("email")
  if (!validRegex.test(email.value)) {
    alert("Email non valida")
    email.classList.add('border')
    email.classList.add('border-danger')
    return
  }
  email.classList.remove('border')
  email.classList.remove('border-danger')
  vp = document.getElementById("vecchia-p").value
  np = document.getElementById("nuova-p").value
  cp = document.getElementById("conferma-p").value
  var data = {
    "nome": document.getElementById("nome").value,
    "cognome": document.getElementById("cognome").value,
    "email": document.getElementById("email").value,
    "username": document.getElementById("username").value,
    "date": document.getElementById("datanasc").value,
  }
  var g = document.getElementsByName("generi-selezionati")
  var genres = Array()
  for (let i = 0; i < g.length; i++) {
    if (g[i].checked)
      genres.push(g[i].value)
  }
  data.genres = genres
  console.log(data.genres)
  if (vp != "" && np != "" && cp != "") {
    if (np != cp) {
      document.getElementById("conferma-p").classList.add('border')
      document.getElementById("conferma-p").classList.add('border-danger')
      document.getElementById("nuova-p").classList.add('border')
      document.getElementById("nuova-p").classList.add('border-danger')
      alert("Le due password non coincidono")
      return
    }
    document.getElementById("conferma-p").classList.remove('border')
    document.getElementById("conferma-p").classList.remove('border-danger')
    document.getElementById("nuova-p").classList.remove('border')
    document.getElementById("nuova-p").classList.remove('border-danger')
    data.oldpassword = vp
    data.password = np
  } else if (vp != "" || np != "" || cp != "") {
    alert("Tutti i campi della password devono essere compilati, se si vuole modificarla")
    return
  }
  fetch("http://127.0.0.1:3100/users/" + JSON.parse(localStorage.getItem("user"))._id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  })
    .then(response => {
      if (response.ok)
        response.json().then(r => {
          localStorage.setItem("user", JSON.stringify(r))
          //document.getElementById("alert").classList.remove("d-none")
          const toastBootstrap = bootstrap.Toast.getOrCreateInstance(document.getElementById('liveToast'))
          toastBootstrap.show()
          document.getElementById("vecchia-p").classList.remove('border')
          document.getElementById("vecchia-p").classList.remove('border-danger')
        })
      else
        response.text().then(r => {
          alert(r)
          if (r=="La vecchia password è errata") {
            document.getElementById("vecchia-p").classList.add('border')
            document.getElementById("vecchia-p").classList.add('border-danger')
          }
        })
    })
}

function delete_account() {
  if (confirm("Vuoi veramente eliminare il tuo account?")) {
    fetch("http://127.0.0.1:3100/users/" + JSON.parse(localStorage.getItem("user"))._id, {
      method: "DELETE",
    })
    .then(response => {
      if (response.ok) {
        logout()
      }
    })
  }
}

function play(id) {
  console.log(id)
  document.getElementById("player-container").innerHTML = `
  <iframe style="border-radius:15px; max-width:95%; width:450px; height:80px" id="player"
  src="https://open.spotify.com/embed/track/${id}" 
  frameBorder="0" allowfullscreen=""
  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy">
  </iframe>`
}

window.onSpotifyIframeApiReady = (IFrameAPI) => {
  const element = document.getElementById('embed-iframe');
  const options = {
    width: 450,
    height: 80
  };
  const callback = (EmbedController) => {
    document.querySelectorAll('.brano').forEach(
      b => {
        b.addEventListener('click', () => {
          console.log(b.dataset.spotifyId)
          EmbedController.loadUri(b.dataset.spotifyId)
          document.getElementById("container-player").classList.remove("d-none")
          EmbedController.play()
        });
      })
  };
  IFrameAPI.createController(element, options, callback);
};

function riempimodal(id) {
  document.getElementById("modal-body").innerHTML = "Caricamento..."
  fetch("http://127.0.0.1:3100/user_playlist?username=" + logged_user.username, {
    method: "GET",
  }).then(response => response.json())
    .then(pl => {
      var s = `<form>
            <div class="input-group">
              <span class="input-group-text w-25">Playlist: </span>
                <select class="form-select" id="playlist">`
      for (var i = 0; i < pl.length; i++) {
        s += `<option value="${pl[i]._id}">${pl[i].name}</option>`
      }
      s += `</select>
        </div>
        </form>`
      document.getElementById("modal-body").innerHTML = s
      document.getElementById("aggiungi").setAttribute("onclick", "aggiungi('" + id + "')")
    })
}

function aggiungi(id_brano) {
  var id_playlist = document.getElementById("playlist").value
  fetch("http://127.0.0.1:3100/playlist/" + id_playlist + "/" + id_brano, {
    method: 'PUT'
  })
    .then(response => {
      if (!response.ok) {
        alert("Errore")
      } else {
        document.getElementById("chiudi").click()
      }
    })
}

