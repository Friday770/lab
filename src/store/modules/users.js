import { getSelectedUsers, getAllUsersNoPages } from '@/api/user'

const getDefaultState = () => {
  return {
    allUserFlag: false,
    selectUsersInfo: [],
    uidToUser: {}
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_USERS: (state, users) => {
    state.selectUsersInfo = users
  },
  SAVE_UIDTOUSER: (state, users) => {
    for (let i = 0; i < users.length; i++) {
      state.uidToUser[users[i].id] = users[i]
    }
  },
  SET_Flag: (state, flag) => {
    state.allUserFlag = flag
  }
}

const actions = {
  // get selected users by page
  getSelectedUsers({ commit, state }, conditionData) {
    return new Promise((resolve, reject) => {
      getSelectedUsers(state.token, conditionData).then((response) => {
        commit('SAVE_USERS', response.data)
        commit('SET_Flag', false)
        resolve(response.data.rows)
      }).catch(error => {
        reject(error)
      })
    })
  },
  getAllUsersNoPages({ commit, state }) {
    return new Promise((resolve, reject) => {
      getAllUsersNoPages().then((response) => {
        commit('SAVE_USERS', response.data)
        commit('SET_Flag', true)
        commit('SAVE_UIDTOUSER', response.data)
        resolve(response.data)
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

