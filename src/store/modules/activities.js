import { getActivities, saveActivities } from '@/api/activities'

const getDefaultState = () => {
  return {
    activities: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_ACTIVITIES: (state, activities) => {
    state.activities = activities
  }
}

const actions = {
  // get selected users by page
  getActivities({ commit, state }, conditionData) {
    return new Promise((resolve, reject) => {
      getActivities(state.token, conditionData).then((response) => {
        commit('SAVE_ACTIVITIES', response.data)
        resolve(response.data)
      }).catch(error => {
        reject(error)
      })
    })
  },
  saveActivities({ commit, state }, conditionData) {
    return new Promise((resolve, reject) => {
      saveActivities(state.token, conditionData).then((response) => {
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

