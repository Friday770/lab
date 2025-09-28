import Cookies from 'js-cookie'

const TokenKey = 'IOMS_token'
const SecretKey = 'IOMS_secret'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getSecret() {
  return Cookies.get(SecretKey)
}

export function setSecret(secret) {
  return Cookies.set(SecretKey, secret)
}

export function removeSecret() {
  return Cookies.remove(SecretKey)
}
