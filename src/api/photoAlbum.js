import request from '@/utils/request'

export function getAllAlbums() {
  return request({
    url: '/photoAlbum/getAllAlbums',
    method: 'get'
  })
}

export function getAlbumByID(aid) {
  return request({
    url: '/photoAlbum/getAlbumByID/' + aid,
    method: 'get'
  })
}

export function createAlbum(album) {
  return request({
    url: '/photoAlbum/createAlbum',
    method: 'post',
    data: album
  })
}

export function updateAlbum(album) {
  return request({
    url: '/photoAlbum/updateAlbum',
    method: 'put',
    data: album
  })
}

export function deleteAlbumByID(aids) {
  return request({
    url: '/photoAlbum/deleteAlbumByID/' + aids,
    method: 'delete'
  })
}

export function getPhotosByAlbumID(aid) {
  return request({
    url: '/photoAlbum/getPhotosByAlbumID/' + aid,
    method: 'get'
  })
}

export function addPhotoByAlbumID(aid, fileData, onProgress) {
  return request({
    url: '/photoAlbum/addPhotoByAlbumID/' + aid,
    method: 'put',
    data: fileData,
    timeout: 0,
    onUploadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}

export function deletePhotoByAlbumID(aid, fids) {
  return request({
    url: '/photoAlbum/deletePhotoByAlbumID/' + aid + '/' + fids,
    method: 'delete'
  })
}
