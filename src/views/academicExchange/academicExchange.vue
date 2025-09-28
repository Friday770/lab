<template>
  <div class="academic-info">
    <h1 class="main-title">学术交流记录</h1>
    <div class="input-section">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入关键词搜索学术活动"
        clearable
        @input="searchAcademics"
      />
    </div>
    <el-button type="primary" @click="openAddDialog" class="add-button">新增学术活动</el-button>

    <div class="table">
      <el-table :data="academics" style="width: 100%">
        <el-table-column prop="id" type="index" label="编号" width="60"></el-table-column>
        <el-table-column prop="speaker" label="主讲人"></el-table-column>
        <el-table-column prop="title" label="标题"></el-table-column>
        <el-table-column prop="date" label="日期"></el-table-column>
        <el-table-column prop="location" label="地点"></el-table-column>
        <el-table-column prop="summary" label="摘要"></el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button size="small" type="primary" icon="el-icon-edit" @click="openEditDialog(scope.row)" class="action-button edit-btn">编辑</el-button>
            <el-button size="small" type="danger" icon="el-icon-delete" @click="confirmDelete(scope.row.id)" class="action-button delete-btn">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="add-form">
      <el-dialog :visible.sync="dialogVisible" title="学术活动详情">
        <el-form :model="formData">
          <el-form-item label="主讲人">
            <el-input v-model="formData.speaker" required></el-input>
          </el-form-item>
          <el-form-item label="标题">
            <el-input v-model="formData.title" required></el-input>
          </el-form-item>
          <el-form-item label="日期">
            <el-date-picker
              v-model="formData.date"
              type="date"
              placeholder="选择日期"
              required></el-date-picker>
          </el-form-item>
          <el-form-item label="地点">
            <el-input v-model="formData.location" required></el-input>
          </el-form-item>
          <el-form-item label="摘要">
            <el-input v-model="formData.summary" type="textarea" required></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">保存</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import {
  getAllAcademics,
  searchAcademics,
  addAcademic,
  updateAcademic,
  deleteAcademic
} from '@/api/academicexchange.js'
import { MessageBox, Message } from 'element-ui'

export default {
  data() {
    return {
      academics: [],
      dialogVisible: false,
      isEditing: false,
      searchKeyword: '',
      formData: {
        id: null,
        speaker: '',
        title: '',
        date: '',
        location: '',
        summary: ''
      }
    }
  },
  mounted() {
    this.fetchAcademics()
  },
  methods: {
    // 获取所有学术活动
    fetchAcademics() {
      getAllAcademics({}).then((response) => {
        this.academics = response.data
      })
    },
    // 搜索学术活动
    searchAcademics() {
      if (this.searchKeyword.trim() === '') {
        this.fetchAcademics()
      } else {
        searchAcademics(this.searchKeyword).then((response) => {
          this.academics = response.data
        })
      }
    },
    // 删除学术活动
    deleteAcademic(id) {
      deleteAcademic(id).then(() => {
        this.fetchAcademics()
      })
    },
    // 确认删除提示框
    confirmDelete(id) {
      MessageBox.confirm('此操作将永久删除该学术活动, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          // 确认后调用删除方法
          this.deleteAcademic(id)
        })
        .catch(() => {
          Message.info('已取消删除操作')
        })
    },
    // 打开新增模态框
    openAddDialog() {
      this.resetFormData()
      this.isEditing = false
      this.dialogVisible = true
    },
    // 打开编辑模态框
    openEditDialog(academic) {
      this.formData = { ...academic }
      this.isEditing = true
      this.dialogVisible = true
    },
    // 提交表单（新增或编辑）
    submitForm() {
      const action = this.isEditing ? updateAcademic : addAcademic
      action(this.formData).then((res) => {
        this.fetchAcademics()
        this.dialogVisible = false
      }).catch(() => {
        this.dialogVisible = false
      })
    },
    // 重置表单数据
    resetFormData() {
      this.formData = {
        id: null,
        speaker: '',
        title: '',
        date: '',
        location: '',
        summary: ''
      }
    }
  }
}
</script>

<style scoped>
.main-title {
  position: relative;
  z-index: 1;
  font-size: 28px;
  font-weight: bold;
  padding: 12px 20px;          /* 增加内边距 */
  background-color: #409EFF;   /* 蓝色背景 */
  color: white;                /* 白色字体 */
  border-radius: 12px;         /* 加入圆角，值越大越圆 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);  /* 可选阴影 */
  display: inline-block;       /* 保证圆角生效、不会占满整行 */
  margin-bottom: 20px;         /* 与下方保持间距 */
}

/*  */
.academic-info {
  padding: 24px;
  background-color: #f9f9f9; /* 页面整体淡灰底 */
  border-radius: 30px;
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.05);
}

/* 输入框改变 */
.input-section {
  margin-bottom: 20px;  /*   */
  display: flex;
  align-items: center;
  gap: 12px;
}
/* 新增学术活动 */
.add-button {
  transition: all 0.3s ease;
  margin-bottom: 10px;
}
/* 悬停时颜色变化 */
.add-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}
/*  对表格美化  */
.table {
  border-radius: 12px;     /*  表格边框圆角化  */
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06); /* 表格轻微阴影 */
}

/*  对表单调整 */

/* 通用按钮组样式 */
.action-button {
  border-radius: 8px;
  transition: all 0.3s ease;
  padding: 10px 14px;
}

/* 编辑按钮 hover 样式 */
.edit-btn:hover {
  background-color: #66b1ff;
}
/* 删除按钮 hover 样式 */
.delete-btn:hover {
  background-color: #f56c6c;
}
</style>
