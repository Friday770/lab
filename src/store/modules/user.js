import { login, logout, getInfo, register, deleteUser, getUserById, update } from '@/api/user'
import { getToken, setToken, removeToken, getSecret, setSecret, removeSecret } from '@/utils/auth'
import { resetRouter } from '@/router'

const getDefaultState = () => {
  return {
    id: '',
    username: '',
    token: getToken(),
    secret: getSecret(),
    name: '',
    avatar: '',
    email: '',
    address: '',
    telephone: '',
    birthday: '',
    dingtalkId: '',
    introduction: '',
    workplace: '',
    supervisor: '',
    printKey: '',
    admissionYear: '',
    chatLimits: '',
    translateLimits: '',
    translatePDFLimits: '',
    selectedRole: '',
    menus: [], // 用户菜单
    roleId: [],
    roles: [],
    roleszh: [],
    researchInterests: [],
    rank: ''
  }
}

const state = getDefaultState()

const mutations = {
  RESET_STATE: (state) => {
    Object.assign(state, getDefaultState())
  },
  SET_TOKEN: (state, token) => {
    state.token = token
  },
  SET_SECRET: (state, secret) => {
    state.secret = secret
  },
  SET_USERNAME: (state, username) => {
    state.username = username
  },
  SET_NAME: (state, name) => {
    state.name = name
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar
  },
  SET_ROLEID: (state, roleId) => {
    state.roleId = roleId
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles
  },
  SET_ROLESZH: (state, roleszh) => {
    state.roleszh = roleszh
  },
  SET_ID: (state, id) => {
    state.id = id
  },
  SET_ADDRESS: (state, address) => {
    state.address = address
  },
  SET_MENUS: (state, menus) => {
    state.menus = menus
  },
  SET_EMAIL: (state, email) => {
    state.email = email
  },
  SET_TELEPHONE: (state, telephone) => {
    state.telephone = telephone
  },
  SET_BIRTHDAY: (state, birthday) => {
    state.birthday = birthday
  },
  SET_DINGTALKID: (state, dingtalkId) => {
    state.dingtalkId = dingtalkId
  },
  SET_RESEARCHINTERESTS: (state, researchInterests) => {
    state.researchInterests = researchInterests
  },
  SET_INTRODUCTION: (state, introduction) => {
    state.introduction = introduction
  },
  SET_WORKPLACE: (state, workplace) => {
    state.workplace = workplace
  },
  SET_SUPERVISOR: (state, supervisor) => {
    state.supervisor = supervisor
  },
  SET_ADDMISSIONYEAR: (state, admissionYear) => {
    state.admissionYear = admissionYear
  },
  SET_PRINTKEY: (state, printKey) => {
    state.printKey = printKey
  },
  SET_CHATLIMITS: (state, supervisor) => {
    state.chatLimits = supervisor
  },
  SET_TRANSLATELIMITS: (state, admissionYear) => {
    state.translateLimits = admissionYear
  },
  SET_TRANSLATEPDFLIMITS: (state, printKey) => {
    state.translatePDFLimits = printKey
  },
  SET_SELECTEDROLE: (state, selectedRole) => {
    state.selectedRole = selectedRole
  },
  SET_RANK: (state, rank) => {
    state.rank = rank
  }
}

const actions = {
  // user login
  login({ commit }, userInfo) {
    const { username, password, captcha } = userInfo
    return new Promise((resolve, reject) => {
      login({ username: username.trim(), password: password, captcha: captcha }).then(response => {
        const { data } = response
        commit('SET_TOKEN', data.token)
        commit('SET_ROLEID', data.roleId)
        commit('SET_SECRET', data.secret)
        setToken(data.token)
        setSecret(data.secret)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  // Role Selected
  setRealRole({ commit }, data) {
    return new Promise((resolve, reject) => {
      commit('SET_ROLEID', data.rolesid)
      commit('SET_ROLES', data.roles)
      commit('SET_ROLESZH', data.roleszh)
    })
  },

  // Role Selected
  selectRole({ commit }, selectedRole) {
    return new Promise((resolve, reject) => {
      commit('SET_SELECTEDROLE', selectedRole)
    })
  },

  // user register
  register({ commit }, userInfo) {
    return new Promise((resolve, reject) => {
      register(userInfo).then(response => {
        resolve(response)
      }).catch(error => {
        reject(error)
      })
    })
  },

  delete({ commit }, deleteIDs) {
    return new Promise((resolve, reject) => {
      deleteUser(deleteIDs).then(response => {
        resolve(response)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // get user info
  getInfo({ commit, state }, roleId) {
    return new Promise((resolve, reject) => {
      getInfo(state.token, roleId).then(response => {
        const { data } = response
        if (!data) {
          reject('Verification failed, please Login again.')
        }

        const { name, username, avatar, menus, id, email, address, telephone, birthday, dingtalkId,
          researchInterests, introduction, workplace, supervisor, admissionYear, printKey, chatLimits, translateLimits, translatePDFLimits, rank } = data
        menus.push({ path: '*', redirect: '/401', hidden: true })
        // // roles must be a non-empty array
        // if (!roles || roles.length <= 0) {
        //   reject('getInfo: roles must be a non-null array!')
        // }

        // commit('SET_ROLESID', rolesid)
        // commit('SET_ROLES', roles)
        // commit('SET_ROLESZH', roleszh)
        commit('SET_NAME', name)
        commit('SET_USERNAME', username)
        commit('SET_AVATAR', avatar)
        commit('SET_MENUS', menus)
        commit('SET_ID', id)
        commit('SET_EMAIL', email)
        commit('SET_TELEPHONE', telephone)
        commit('SET_BIRTHDAY', birthday)
        commit('SET_ADDRESS', address)
        commit('SET_DINGTALKID', dingtalkId)
        commit('SET_RESEARCHINTERESTS', researchInterests)
        commit('SET_INTRODUCTION', introduction)
        commit('SET_WORKPLACE', workplace)
        commit('SET_SUPERVISOR', supervisor)
        commit('SET_ADDMISSIONYEAR', admissionYear)
        commit('SET_PRINTKEY', printKey)
        commit('SET_CHATLIMITS', chatLimits)
        commit('SET_TRANSLATELIMITS', translateLimits)
        commit('SET_TRANSLATEPDFLIMITS', translatePDFLimits)
        commit('SET_RANK', rank)
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // get user by id
  getUserById({ commit }, id) {
    return new Promise((resolve, reject) => {
      getUserById(id).then(response => {
        const { data } = response
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // get user by id
  update({ commit }, data) {
    return new Promise((resolve, reject) => {
      update(data).then(response => {
        const { data } = response
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // user logout
  logout({ commit, state }) {
    return new Promise((resolve, reject) => {
      logout(state.token).then(() => {
        removeToken() // must remove  token  first
        removeSecret()// must remove  secret  second
        resetRouter()
        commit('RESET_STATE')
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  // remove token
  resetToken({ commit }) {
    return new Promise(resolve => {
      removeToken() // must remove  token  first
      removeSecret()// must remove  secret  second
      commit('RESET_STATE')
      resolve()
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

