import 'dotenv/config'
import app from './app'
const port = Number(process.env.PORT || 5000)
const server = app.listen(port, () => console.log(`Khorasani Group API listening on ${port}`))
server.on('error', error => {
  console.error('Unable to start the API server:', error)
  process.exitCode = 1
})
process.stdin.resume()
