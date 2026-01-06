//navbar
document.getElementById("navbar").innerHTML = `
  <div class="container-fluid">
    <a class="navbar-brand" href="index.html">
      <img src="img/logo-no-background.png" class="m-2" style="height:35px" />
    </a>
    
    <div class="collapse navbar-collapse" id="navbarSupportedContent">
      <ul class="navbar-nav me-auto mb-2 mb-lg-0"></ul>
      <a href="ricerca.html" class="m-2">
        <img src="img/search.png" style="height:35px" />
      </a>
      <a class="m-2" data-bs-toggle="modal" data-bs-target="#modal-userdata" onclick="getData()">
        <img src="img/user.png" style="height:35px" />
      </a>
      <input type="button" class="btn btn-danger text-light fw-bold m-2" value="Logout" onclick="logout()">
      </div>
    </div>
  </div>`

document.body.innerHTML += `
  <div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div id="liveToast" class="toast text-bg-success" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body">
          Aggiornato.
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"
          aria-label="Close"></button>
      </div>
    </div>
  </div>`

//modal
document.getElementById("modal-userdata").innerHTML = `
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="label-userdata">Dati utente</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body" id="userdata-body">
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary text-light rounded-5 fw-bold" data-bs-dismiss="modal">Chiudi</button>
        <button type="button" class="btn btn-info text-light rounded-5 fw-bold" onclick="aggiorna_dati()">Aggiorna</button>
      </div>
    </div>
</div>`