<template>
  <div>
    <el-dialog title="修改所选择的流程" :visible.sync="updateTrainProcessDialogVisible">
      <el-form ref="trainProcessUpdateForm" :model="tempTrainProcess" :rules="trainProcessFormRules">
        <el-form-item label="流程英文名称" prop="processEN" required>
          <el-input v-model="tempTrainProcess.processEN" autocomplete="off" />
        </el-form-item>
        <el-form-item label="流程中文名称" prop="processZH" required>
          <el-input v-model="tempTrainProcess.processZH" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="updateTrainProcessDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleUpdateTrainProcess">确 定</el-button>
      </div>
    </el-dialog>
    <el-dialog title="添加流程" :visible.sync="saveTrainProcessDialogVisible">
      <el-form ref="trainProcessSaveForm" :model="tempTrainProcess" :rules="trainProcessFormRules">
        <el-form-item label="流程英文名称" prop="processEN" required>
          <el-input v-model="tempTrainProcess.processEN" autocomplete="off" />
        </el-form-item>
        <el-form-item label="流程中文名称" prop="processZH" required>
          <el-input v-model="tempTrainProcess.processZH" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="saveTrainProcessDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSaveTrainProcess">确 定</el-button>
      </div>
    </el-dialog>
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>各流程管理</span>
        <el-button style="float: right; padding: 3px 0" type="text" @click="showSaveProcessDialog">添加流程类型</el-button>
      </div>
      <el-table
        :data="trainProcess"
        style="width: 100%"
      >
        <el-table-column
          fixed
          prop="id"
          label="id"
        />
        <el-table-column
          fixed
          prop="processEN"
          label="流程英文名"
        />
        <el-table-column
          fixed
          prop="processZH"
          label="流程中文名"
        />

        <el-table-column
          fixed="right"
          label="操作"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click.native.prevent="showUpdateProcessDialog(scope.row)"
            >
              修改
            </el-button>
            <el-button
              type="text"
              size="small"
              @click.native.prevent="handleDeleteTrainProcess(scope.row.id)"
            >
              移除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import { deleteTrainProcess, getTrainProcess, saveTrainProcess, updateTrainProcess } from '@/api/training'

export default {
  data() {
    return {
      trainProcess: [],
      updateTrainProcessDialogVisible: false,
      saveTrainProcessDialogVisible: false,
      tempTrainProcess: {},
      trainProcessFormRules: {
        processEN: [
          { required: true, message: '流程英文名必填', trigger: 'change' },
          { min: 1, max: 50, message: '长度在 1 到 10 个字符', trigger: 'blur' }
        ],
        processZH: [
          { required: true, message: '流程中文名必填', trigger: 'change' },
          { min: 1, max: 50, message: '长度在 1 到 30 个字符', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.handleSelectTrainProcess()
  },
  methods: {
    handleSelectTrainProcess() {
      getTrainProcess(this.tempTrainProcess).then(res => {
        this.trainProcess = res.data
      })
    },
    handleDeleteTrainProcess(id) {
      deleteTrainProcess(id).then(() => {
        this.handleSelectTrainProcess()
      })
    },
    handleUpdateTrainProcess() {
      this.$refs['trainProcessUpdateForm'].validate((valid) => {
        if (valid) {
          // 如果验证通过，执行原有的提交逻辑
          this.updateTrainProcessDialogVisible = false
          updateTrainProcess(this.tempTrainProcess).then(() => {
            this.tempTrainProcess = {}
            this.handleSelectTrainProcess()
          })
        } else {
          // 弹出提示框
          this.$message({
            message: '请检查输入项',
            type: 'warning'
          })
        }
      })
    },
    handleSaveTrainProcess() {
      this.$refs['trainProcessSaveForm'].validate((valid) => {
        if (valid) {
          this.saveTrainProcessDialogVisible = false
          saveTrainProcess(this.tempTrainProcess).then(() => {
            this.tempTrainProcess = {}
            this.handleSelectTrainProcess()
          })
        } else {
          // 如果验证失败，可以在这里处理
          // 弹出提示框
          this.$message({
            message: '请检查输入项',
            type: 'warning'
          })
        }
      })
    },
    showUpdateProcessDialog(row) {
      this.updateTrainProcessDialogVisible = true
      this.tempTrainProcess = row
    },
    showSaveProcessDialog() {
      this.saveTrainProcessDialogVisible = true
      this.tempTrainProcess = {}
    }
  }
}
</script>

