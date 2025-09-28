import { getSeminar } from '@/api/seminar'

const getDefaultState = () => {
  return {
    seminarInfo: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_SEMINAR: (state, seminars) => {
    state.seminarInfo = seminars
  }
}

const actions = {
  // get Seminar
  getSeminar({ commit }, conditionData) {
    return new Promise((resolve, reject) => {
      getSeminar(conditionData).then((response) => {
        commit('SAVE_SEMINAR', response.data)
        resolve()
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

