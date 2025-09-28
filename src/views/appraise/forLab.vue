<template>
  <div>
    <el-table :data="questionTable">
      <el-table-column prop="id" label="序号" width="50px" align="center">
        <template slot-scope="scope">
          {{ scope.row.id }}
        </template>
      </el-table-column>
      <el-table-column prop="Q1" :label="questionnaireData.Q1 ? questionnaireData.Q1.q_title : ''">
        <template slot-scope="scope">
          {{ scope.row.Q1 }}
        </template>
      </el-table-column>
      <el-table-column prop="Q2" :label="questionnaireData.Q2 ? questionnaireData.Q2.q_title : ''">
        <template slot-scope="scope">
          {{ scope.row.Q2 }}
        </template>
      </el-table-column>
      <el-table-column prop="Q3" :label="questionnaireData.Q3 ? questionnaireData.Q3.q_title : ''">
        <template slot-scope="scope">
          {{ scope.row.Q3 }}
        </template>
      </el-table-column>
    </el-table>
    <el-backtop>
      <div
        style="height: 100%; width: 100%; background-color: #f2f5f6; box-shadow: 0 0 6px rgba(0,0,0, .12); text-align: center; line-height: 40px; color: #1989fa;"
      >👆</div>
    </el-backtop>
  </div>
</template>

<script>
import { getUserDefine } from '@/api/userDefine'

export default {
  name: 'AppraiseForLab',
  data() {
    return {
      questionTable: [],
      questionnaireData: {},
      questionnaireResultData: {}
    }
  },
  mounted() {
    this.initialize()
  },
  methods: {
    async initialize() {
      await this.getUserDefine()
      await this.getTable()
    },
    async getUserDefine() {
      const conditionData = {
        'keyword': '2023春季学期问卷'
      }
      await getUserDefine(conditionData).then(res => {
        this.questionnaireData = JSON.parse(res.data[0].detail)
      }).finally(() => {
      })
      const conditionData2 = {
        'keyword': '2023春季学期问卷提交情况'
      }
      await getUserDefine(conditionData2).then(res => {
        this.questionnaireResultData = res.data
      }).finally(() => {
      })
    },
    async getTable() {
      for (let i = 0; i < this.questionnaireResultData.length; i++) {
        this.questionTable.push({
          'id': i + 1,
          'Q1': JSON.parse(this.questionnaireResultData[i]['detail']).Q1,
          'Q2': JSON.parse(this.questionnaireResultData[i]['detail']).Q2,
          'Q3': JSON.parse(this.questionnaireResultData[i]['detail']).Q3
        })
      }
    }
  }
}
</script>
