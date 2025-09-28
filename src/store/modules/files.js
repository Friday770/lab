import { getFiles, deleteFile } from '@/api/upload'

const getDefaultState = () => {
  return {
    selectFilesInfo: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_FILES: (state, files) => {
    state.selectFilesInfo = files
  }
}

const actions = {
  // get files
  getFiles({ commit, state }, conditionData) {
    return new Promise((resolve, reject) => {
      getFiles(state.token, conditionData).then((response) => {
        commit('SAVE_FILES', response.data)
        resolve(response.data.rows)
      }).catch(error => {
        reject(error)
      })
    })
  },
  delete({ commit }, deleteIDs) {
    return new Promise((resolve, reject) => {
      deleteFile(deleteIDs).then(response => {
        resolve(response)
      }).catch(error => {
        reject(error)
      })
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

