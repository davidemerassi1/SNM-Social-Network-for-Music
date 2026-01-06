const mongoClient = require('mongodb').MongoClient;
const ObjectId = require('mongodb').ObjectId;
const crypto = require('crypto')
const cors = require('cors')
const express = require('express')
const uri = "mongodb+srv://davidemerassi:pwm2023@pwm.ejmxjzv.mongodb.net/";
const app = express()
const LocalStorage = require('node-localstorage').LocalStorage
localStorage = new LocalStorage('./scratch')
var pwmClient
(async () => {
  pwmClient = await new mongoClient(uri).connect()
})();
try {
  const swaggerDocument = require('./swagger-output.json');
  const swaggerUi = require('swagger-ui-express');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch {
  console.log("Swagger non trovato; assicurati di aver eseguito il comando 'node swagger.js' per generare la documentazione")
}
app.use(cors())
app.use(express.json())

function hash(input) {
  return crypto.createHash('md5')
    .update(input)
    .digest('hex')
}

app.post("/users", async function (req, res) {
  //#swagger.description = 'Aggiunge un utente al db'
  //#swagger.tags = ['Users']
  user = req.body
  if (user.nome == undefined) {
    res.status(400).send("Missing Name")
    return
  }
  if (user.cognome == undefined) {
    res.status(400).send("Missing Surname")
    return
  }
  if (user.username == undefined) {
    res.status(400).send("Missing Username")
    return
  }
  if (user.email == undefined) {
    res.status(400).send("Missing Email")
    return
  }
  var validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+.[a-zA-Z0-9-.]+$/;
  if (!validRegex.test(user.email)) {
    res.status(400).send("Email non valida")
    return
  }
  if (user.password == undefined || user.password.length < 3) {
    res.status(400).send("Password is missing or too short")
    return
  }
  if (user.date == undefined) {
    res.status(400).send("Date is missing or too short")
    return
  }
  user.password = hash(user.password)
  user.follow = Array()
  try {
    await pwmClient.db("progetto").collection('utenti').insertOne(user)
    res.sendStatus(200)
  }
  catch (e) {
    if (e.code == 11000) {
      res.status(400).send(Object.keys(e.keyPattern)[0] + " già presente")
      return
    }
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/users/:id", async function (req, res) {
  //#swagger.description = 'Restituisce i dati di un utente dato il suo id'
  //#swagger.tags = ['Users']
  try {
    var id = req.params.id
    var user = await pwmClient.db("progetto").collection('utenti').findOne({ "_id": new ObjectId(id) })
    if (user != null)
      res.json(user)
    else
      res.status(400).send("Utente non trovato")
    
  } catch (e) {
    res.status(500).send("Errore: " + e)
  }
})

app.post("/login", async (req, res) => {
  //#swagger.description = 'Se va a buon fine restituisce i dati dell\'utente, altrimenti 401'
  //#swagger.tags = ['Login']
  login = req.body
  if (login.username == undefined) {
    res.status(400).send("Missing username")
    return
  }
  if (login.password == undefined) {
    res.status(400).send("Missing Password")
    return
  }
  login.password = hash(login.password)
  try {
    var filter = {
      $and: [
        {
          $or: [
            {
              "email": login.username
            },
            {
              "username": login.username
            }
          ]
        },
        { "password": login.password }
      ]
    }
    var loggedUser = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    if (loggedUser == null) {
      res.status(401).send("Unauthorized")
    } else {
      res.json(loggedUser)
    }
    
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.post("/favourite_genres/:id", async function (req, res) {
  //#swagger.description = 'Imposta i generi preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var user_id = req.params.id
    var genres = req.body
    var filter = { "_id": new ObjectId(user_id) }
    await pwmClient.db("progetto").collection('utenti').updateOne(filter, { $set: { "genres": genres } })
    res.sendStatus(200)
    
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/favourite_genres/:id", async function (req, res) {
  //#swagger.description = 'Restituisce i generi preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var id = req.params.id
    var filter = { "_id": new ObjectId(id) }
    var result = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    res.send(result.genres)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.post("/favourite_artists/:id", async function (req, res) {
  //#swagger.description = 'Imposta gli artisti preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var id = req.params.id
    var artists = req.body
    var filter = { "_id": new ObjectId(id) }
    var result = await pwmClient.db("progetto").collection('utenti').updateOne(filter, { $set: { "artists": artists } })
    res.sendStatus(200)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/favourite_artists/:id", async function (req, res) {
  //#swagger.description = 'Restituisce la lista degli artisti preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var id = req.params.id
    var filter = { "_id": new ObjectId(id) }
    var result = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    console.log(result)
    res.send(result.artists)
    
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.delete("/favourite_artists/:id/:artist_id", async function (req, res) {
  //#swagger.description = 'Rimuove un artista dai preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var id = req.params.id
    var artist = req.params.artist_id
    var filter = { "_id": new ObjectId(id) }
    var result = await pwmClient.db("progetto").collection('utenti').updateOne(filter, {$pull: {"artists" : artist}})
    console.log(result)
    res.sendStatus(200)
    
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.put("/favourite_artists/:id/:artist_id", async function (req, res) {
  //#swagger.description = 'Aggiunge un artista ai preferiti di un utente'
  //#swagger.tags = ['User preferences']
  try {
    var id = req.params.id
    var artist = req.params.artist_id
    var filter = { "_id": new ObjectId(id) }
    var result = await pwmClient.db("progetto").collection('utenti').updateOne(filter, {$push: {"artists" : artist}})
    console.log(result)
    res.sendStatus(200)
    
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/user_playlist", async function (req, res) {
  //#swagger.description = 'Restituisce le playlist di un utente'
  //#swagger.tags = ['Users']
  /* #swagger.parameters['all'] = {
        in: 'query',
        description: 'Specificare true se si vogliono restituite anche le playlist aggiunte ma non di proprietà'
} */
  var username = req.query.username
  try {
    var filter = { "owner": username }
    var pl = await pwmClient.db("progetto").collection('playlist').find(filter).project({ name: 1, owner: 1 }).toArray()
    var follows = await pwmClient.db("progetto").collection('utenti').findOne({ "username": username })
    follows = follows.follow
    if (follows != undefined && req.query.all) {
      for (var i = 0; i < follows.length; i++)
        follows[i] = new ObjectId(follows[i])
      filter = { "_id": { $in: follows } }
      var pl2 = await pwmClient.db("progetto").collection('playlist').find(filter).project({ name: 1, owner: 1 }).toArray()
      pl = pl.concat(pl2)
    }
    res.json(pl)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.post("/playlist", async function (req, res) {
  //#swagger.description = 'Crea una nuova playlist'
  //#swagger.tags = ['Playlist']
  var data = req.body
  data.songs = new Array()
  data.public = false
  try {
    var result = await pwmClient.db("progetto").collection('playlist').insertOne(data)
    if (result.acknowledged)
      res.sendStatus(200)
    else
      res.sendStatus(500)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.put("/playlist/:id", async function (req, res) {
  //#swagger.description = 'Modifica una playlist esistente'
  //#swagger.tags = ['Playlist']
  var data = req.body
  var id = req.params.id
  try {
    var result = await pwmClient.db("progetto").collection('playlist').updateOne({ "_id": new ObjectId(id) }, { $set: data })
    var updated = await pwmClient.db("progetto").collection('playlist').findOne({ "_id": new ObjectId(id) })
    if (result.acknowledged)
      res.status(200).send(updated)
    else
      res.sendStatus(500)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.delete("/playlist/:id", async function (req, res) {
  //#swagger.description = 'Rimuove una playlist esistente'
  //#swagger.tags = ['Playlist']
  var id = req.params.id
  try {
    var result = await rimuoviPl(id)
    if (result)
      res.sendStatus(200)
    else
      res.sendStatus(500)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

async function rimuoviPl(id) {
  var pl = await pwmClient.db("progetto").collection('playlist').findOne({ "_id": new ObjectId(id) })
  var followers = pl.followers
  if (followers != undefined && followers.length != 0) {
    var filter = { "username": { $in: followers } }
    await pwmClient.db("progetto").collection("utenti").updateMany(filter, { $pull: { "follow": id } })
  }
  var result = await pwmClient.db("progetto").collection('playlist').deleteOne({ "_id": new ObjectId(id) })
  return result.deletedCount == 1
}

app.delete("/playlist/:id/:pos", async function (req, res) {
  //#swagger.description = 'Rimuove il brano di posizione :pos dalla playlist'
  //#swagger.tags = ['Playlist']
  var id = req.params.id
  var id_brano = req.params.pos
  try {
    var position = "\"songs." + id_brano + "\""
    console.log(position)
    var result = await pwmClient.db("progetto").collection("playlist").updateOne({ "_id": new ObjectId(id) }, { $unset: { ["songs." + id_brano]: 1 } });
    console.log(result)
    var result = await pwmClient.db("progetto").collection('playlist').updateOne({ "_id": new ObjectId(id) }, { $pull: { songs: null } })
    console.log(result)
    if (result.modifiedCount == 1)
      res.sendStatus(200)
    else
      res.sendStatus(500)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.put("/playlist/:id/:id_brano", async function (req, res) {
  //#swagger.description = 'Inserisce un brano nella playlist'
  //#swagger.tags = ['Playlist']
  var id = req.params.id
  var id_brano = req.params.id_brano
  try {
    var result = await pwmClient.db("progetto").collection('playlist').updateOne({ "_id": new ObjectId(id) }, { $push: { "songs": id_brano } })
    if (result.modifiedCount == 1)
      res.sendStatus(200)
    else
      res.sendStatus(500)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/playlist", async function (req, res) {
  //#swagger.description = 'Restituisce i dati di una playlist'
  //#swagger.tags = ['Playlist']
  var id = req.query.id
  try {
    var pl = await pwmClient.db("progetto").collection('playlist').findOne({ _id: new ObjectId(id) })
    console.log(pl)
    if (pl != null)
      res.json(pl)
    else
      res.sendStatus(404)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.post("/user_playlist/:userid/:pl_id", async function (req, res) {
  //#swagger.description = 'Aggiunge una playlist ai preferiti di un utente'
  //#swagger.tags = ['User preferences']
  pl_id = req.params.pl_id
  user_id = req.params.userid
  try {
    await pwmClient.db("progetto").collection('utenti').updateOne({ _id: new ObjectId(user_id) }, { $push: { "follow": pl_id } })
    var user = await pwmClient.db("progetto").collection("utenti").findOne({ _id: new ObjectId(user_id) })
    await pwmClient.db("progetto").collection('playlist').updateOne({ _id: new ObjectId(pl_id) }, { $push: { "followers": user.username } })
    res.sendStatus(200)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.delete("/user_playlist/:userid/:pl_id", async function (req, res) {
  //#swagger.description = 'Rimuove una playlist dai preferiti di un utente'
  //#swagger.tags = ['User preferences']
  pl_id = req.params.pl_id
  user_id = req.params.userid
  try {
    await pwmClient.db("progetto").collection('utenti').updateOne({ _id: new ObjectId(user_id) }, { $pull: { "follow": pl_id } })
    var user = await pwmClient.db("progetto").collection("utenti").findOne({ _id: new ObjectId(user_id) })
    await pwmClient.db("progetto").collection('playlist').updateOne({ _id: new ObjectId(pl_id) }, { $pull: { "followers": user.username } })
    res.sendStatus(200)
  }
  catch (e) {
    console.log(e);
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.put("/users/:id", async function (req, res) {
  //#swagger.description = 'Modifica i dati di un utente esistente'
  //#swagger.tags = ['Users']
  updatedUser = req.body
  id = req.params.id
  if (updatedUser.nome == undefined) {
    res.status(400).send("Missing Name")
    return
  }
  if (updatedUser.cognome == undefined) {
    res.status(400).send("Missing Surname")
    return
  }
  if (updatedUser.email == undefined) {
    res.status(400).send("Missing Email")
    return
  }
  if (updatedUser.username == undefined) {
    res.status(400).send("Missing Username")
    return
  }
  if (updatedUser.date == undefined) {
    res.status(400).send("Missing birth date")
    return
  }
  if (updatedUser.oldpassword == undefined && updatedUser.password != undefined) {
    res.status(400).send("Missing old password")
    return
  }
  try {
    var filter = { "_id": new ObjectId(id) }
    if (updatedUser.password != undefined) {
      var userdata = await pwmClient.db("progetto").collection("utenti").findOne(filter)
      var vecchia_p = userdata.password
      if (hash(updatedUser.oldpassword) != vecchia_p) {
        res.status(401).send("La vecchia password è errata")
        return
      }
      delete updatedUser.oldpassword
      updatedUser.password = hash(updatedUser.password)
    }
    var olduser = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    await pwmClient.db("progetto").collection('utenti').updateOne(filter, { $set: updatedUser })
    var user = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    if (olduser.username != user.username) {
      for (var i=0; i<olduser.follow.length; i++) {
        await pwmClient.db("progetto").collection('playlist').updateOne({_id: new ObjectId(olduser.follow[i])}, {$pull: {followers: olduser.username}})
        await pwmClient.db("progetto").collection('playlist').updateOne({_id: new ObjectId(olduser.follow[i])}, {$push: {followers: user.username}})
      }
      await pwmClient.db("progetto").collection("playlist").updateMany({owner: olduser.username}, {$set: {owner: user.username}})
    }
    res.send(user)
    
  } catch (e) {
    if (e.code == 11000) {
      res.status(400).send("Utente già presente")
      return
    }
    res.status(500).send(`Errore generico: ${e}`)
  };
})

app.delete("/users/:id", async function (req, res) {
  //#swagger.description = 'Rimuove un utente esistente'
  //#swagger.tags = ['Users']
  id = req.params.id
  try {
    var filter = { "_id": new ObjectId(id) }
    var user = await pwmClient.db("progetto").collection('utenti').findOne(filter)
    if(user==null) {
      res.status(404).send("Utente non trovato")
      return
    }
    await pwmClient.db("progetto").collection('utenti').deleteOne(filter)
    filter = { "owner": user.username }
    var toBeRemoved = await pwmClient.db("progetto").collection('playlist').find(filter).project({"_id":1}).toArray()
    console.log(toBeRemoved)
    for (var i=0; i<toBeRemoved.length; i++) {
      rimuoviPl(toBeRemoved[i]._id)
    }
    for (var i=0; i<user.follow.length; i++) {
      await pwmClient.db("progetto").collection('playlist').updateOne({_id: new ObjectId(user.follow[i])}, {$pull: {followers: user.username}})
    }
    res.sendStatus(200)
  } catch (e) {
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.get("/cerca_pl", async function (req, res) {
  //#swagger.description = 'Ricerca di una playlist'
  //#swagger.tags = ['Playlist']
  /* #swagger.parameters['search_type'] = {
        in: "query",
        description: "tag or track",
        required: true
} */
  var q = req.query.q.toLowerCase()
  try {
    if (req.query.search_type == "tag") {
      var filter = { $and: [{ "tags": {$regex: new RegExp(q, "i")} }, { "public": true }] }
      var result = await pwmClient.db("progetto").collection("playlist").find(filter).toArray()
      res.status(200).send(result)
    } else if (req.query.search_type == "track") {
      var result = await pwmClient.db("progetto").collection("playlist").find({ "public": true }).toArray()
      var r = Array()
      var token = await getToken();
      for (var i = 0; i < result.length; i++) {
        if(result[i].songs.length==0) continue //se una playlist è vuota non deve essere fatta la richiesta a Spotify perchè darebbe errore
        await fetch("https://api.spotify.com/v1/tracks?market=IT&ids=" + result[i].songs.toString(), {
          method: "GET",
          headers: {
            Authorization: "Bearer " + token,
          },
        })
          .then(response => response.json())
          .then(tracks => {
            t = tracks.tracks
            console.log(tracks)
            for (var j = 0; j < t.length; j++) {
              if (t[j].name.toLowerCase().includes(q)) {
                r.push(result[i])
                break
              }
            }
          })
      }
      res.status(200).send(r)
    } else
      res.status(400).send("search_type missing or unsupported")
  } catch (e) {
    res.status(500).send(`Errore generico: ${e}`)
  }
})

app.listen(3100, "0.0.0.0", () => {
  console.log("Server partito porta 3100")
})


const client_id = "8912c93278104cdf88b7460cc67cbb59"
const client_secret = "a81eee3b2d4b4388ba0444487f40b40b"
async function getToken() {
  if (localStorage.getItem("token") == null || JSON.parse(localStorage.getItem("token")).expiry < new Date()) {
    await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: "Basic " + btoa(`${client_id}:${client_secret}`),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
    })
      .then((response) => response.json())
      .then((tokenResponse) => {
        console.log(tokenResponse)
        var token = {
          "key": tokenResponse.access_token,
          "expiry": (new Date).getTime() + 3600000
        }
        localStorage.setItem("token", JSON.stringify(token))
      })
  }
  return JSON.parse(localStorage.getItem("token")).key
}

app.get("/token", async function (req,res) {
  //#swagger.description = 'Restituisce un token d\'accesso alle API Spotify'
  //#swagger.tags = ['Token']
  await getToken()
  res.send(localStorage.getItem("token"))
})