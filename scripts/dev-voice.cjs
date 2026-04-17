const { spawn } = require('child_process')
const http = require('http')

function requestJson(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => {
        data += chunk
      })
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (error) {
          reject(error)
        }
      })
    })

    req.on('error', reject)
  })
}

async function waitForNgrokUrl(timeoutMs = 30000) {
  const start = Date.now()

  while (Date.now() - start < timeoutMs) {
    try {
      const payload = await requestJson('http://127.0.0.1:4040/api/tunnels')
      const tunnels = Array.isArray(payload.tunnels) ? payload.tunnels : []
      const httpsTunnel = tunnels.find((tunnel) => typeof tunnel.public_url === 'string' && tunnel.public_url.startsWith('https://'))

      if (httpsTunnel) {
        return httpsTunnel.public_url
      }
    } catch {
      // Ngrok API may not be ready yet.
    }

    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  throw new Error('Timed out waiting for ngrok public URL. Ensure ngrok is installed and authenticated.')
}

function run() {
  const ngrokBinary = process.env.NGROK_BIN || 'ngrok'
  const ngrokArgs = ['http', '3000']

  if (process.env.NGROK_AUTHTOKEN) {
    ngrokArgs.push('--authtoken', process.env.NGROK_AUTHTOKEN)
  }

  console.log('[voice-dev] Starting ngrok tunnel...')
  const ngrok = spawn(ngrokBinary, ngrokArgs, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  })

  ngrok.stdout.on('data', (chunk) => {
    process.stdout.write(`[ngrok] ${chunk}`)
  })

  ngrok.stderr.on('data', (chunk) => {
    process.stderr.write(`[ngrok] ${chunk}`)
  })

  ngrok.on('error', (error) => {
    console.error('[voice-dev] Failed to start ngrok:', error.message)
    process.exit(1)
  })

  let devServer = null

  const shutdown = () => {
    if (devServer && !devServer.killed) {
      devServer.kill('SIGINT')
    }

    if (!ngrok.killed) {
      ngrok.kill('SIGINT')
    }
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)

  waitForNgrokUrl()
    .then((publicUrl) => {
      console.log(`[voice-dev] Using APP_PUBLIC_URL=${publicUrl}`)
      console.log('[voice-dev] Starting Next.js dev server...')

      devServer = spawn('pnpm', ['dev'], {
        stdio: 'inherit',
        shell: true,
        env: {
          ...process.env,
          APP_PUBLIC_URL: publicUrl,
        },
      })

      devServer.on('exit', (code) => {
        shutdown()
        process.exit(code || 0)
      })
    })
    .catch((error) => {
      console.error('[voice-dev] ' + error.message)
      shutdown()
      process.exit(1)
    })
}

run()
