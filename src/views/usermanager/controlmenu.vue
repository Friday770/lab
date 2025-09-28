<template>
  <div class="menu-management-container">
    <!-- 顶部标题 -->
    <div class="page-header">
      <h1 class="main-title">菜单管理系统</h1>
      <div class="header-divider"></div>
    </div>

    <!-- 查询表单 -->
    <el-card class="query-card" shadow="hover">
      <div class="card-header">
        <i class="el-icon-search"></i>
        <span>查询条件</span>
      </div>
      <el-form :inline="true" class="search-form">
        <el-form-item label="用户身份">
          <el-select 
            v-model="userCondition.roleId" 
            placeholder="请选择身份" 
            class="role-select">
            <el-option
              v-for="item in allRoleType"
              :key="item.id"
              :label="item.namezh"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button 
            type="primary" 
            icon="el-icon-search" 
            class="search-button" 
            :disabled="!userCondition.roleId"
            @click="search">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 菜单表格 -->
    <el-card class="table-card" shadow="hover">
      <div class="card-header">
        <i class="el-icon-menu"></i>
        <span>菜单列表</span>
      </div>
      
      <div v-if="tableData.length === 0" class="empty-data">
        <i class="el-icon-document"></i>
        <p>暂无数据，请先选择身份进行查询</p>
      </div>
      
      <el-table 
        v-else 
        :data="tableData" 
        border 
        style="width: 100%;" 
        size="medium"
        row-key="id"
        highlight-current-row
        stripe>
        <!-- 菜单名称 -->
        <el-table-column prop="namezh" label="菜单名称" min-width="180">
          <template #default="scope">
            <div class="menu-name">
              <i class="el-icon-folder-opened"></i>
              <span>{{ scope.row.namezh }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 菜单路径 -->
        <el-table-column prop="path" label="主菜单路径" min-width="250">
          <template #default="scope">
            <el-tag type="info" effect="plain">{{ scope.row.path }}</el-tag>
          </template>
        </el-table-column>

        <!-- 子菜单 -->
        <el-table-column label="子菜单" min-width="300">
          <template #default="scope">
            <div v-if="scope.row.children && scope.row.children.length > 0" class="submenu-list">
              <el-tag 
                v-for="sub in scope.row.children" 
                :key="sub.id"
                type="success"
                effect="light"
                class="submenu-tag"
                @click="editMenu(sub)">
                <i :class="sub.iconCls || 'el-icon-menu'"></i> {{ sub.namezh }}
              </el-tag>
            </div>
            <div v-else class="no-submenu">
              <i class="el-icon-info"></i> 暂无子菜单
            </div>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-tooltip content="添加子菜单" placement="top">
                <el-button 
                  type="primary" 
                  icon="el-icon-plus" 
                  circle
                  size="big" 
                  @click="showAddDialog(scope.row)">
                </el-button>
              </el-tooltip>
              <el-tooltip content="删除子菜单" placement="top">
                <el-button 
                  type="danger" 
                  icon="el-icon-delete" 
                  circle
                  size="big"
                  :disabled="!scope.row.children || scope.row.children.length === 0" 
                  @click="showDeleteDialog(scope.row)">
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 删除子菜单弹窗 -->
    <el-dialog 
      title="删除子菜单" 
      :visible.sync="deleteDialogVisible" 
      width="30%"
      custom-class="custom-dialog">
      <div class="dialog-content">
        <div class="dialog-header">
          <i class="el-icon-warning" style="color: #E6A23C;"></i>
          <span>请选择要删除的子菜单</span>
        </div>
        
        <el-checkbox-group v-model="selectedSubMenus" class="submenu-checkbox-group">
          <el-checkbox
            v-for="sub in currentParent.children"
            :key="sub.id"
            :label="sub.id"
            class="submenu-checkbox"
          >
            <span>{{ sub.namezh }}</span>
            <el-tag size="mini" type="info">{{ sub.path }}</el-tag>
          </el-checkbox>
        </el-checkbox-group>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" :disabled="selectedSubMenus.length === 0" @click="confirmDeleteSubMenus">
          <i class="el-icon-delete"></i> 删除所选
        </el-button>
      </div>
    </el-dialog>
    
    <!-- 添加子菜单弹窗 -->
    <el-dialog 
      title="添加子菜单" 
      :visible.sync="addDialogVisible" 
      width="40%" 
      :before-close="handleClose"
      custom-class="custom-dialog">
      <div class="dialog-content add-menu-form">
        <div class="parent-menu-info">
          <span class="label">父级菜单:</span>
          <el-tag type="primary" effect="dark">{{ currentParent.namezh || '菜单管理' }}</el-tag>
        </div>

        <el-form ref="menuForm" :model="menuForm" :rules="rules" label-width="80px" class="menu-form">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="菜单名称" prop="namezh">
                <el-input 
                  v-model="menuForm.namezh" 
                  placeholder="请输入子菜单在页面展示的名称"
                  prefix-icon="el-icon-edit">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="英文名称" prop="name">
                <el-input 
                  v-model="menuForm.name" 
                  placeholder="请输入驼峰格式的英文名称"
                  prefix-icon="el-icon-edit-outline">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="菜单路径" prop="path">
                <el-input 
                  v-model="menuForm.path" 
                  placeholder="请输入新子菜单的路径"
                  prefix-icon="el-icon-link">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="组件路径" prop="component">
                <el-input 
                  v-model="menuForm.component" 
                  placeholder="请输入新子菜单在前端路径"
                  prefix-icon="el-icon-folder">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="图标" prop="iconCls">
            <div class="icon-selector">
              <icon-picker v-model="menuForm.iconCls" />
              <div class="selected-icon" v-if="menuForm.iconCls">
                <i :class="menuForm.iconCls"></i>
                <span>已选: {{ menuForm.iconCls }}</span>
              </div>
            </div>
          </el-form-item>
          
          <el-form-item label="保持活跃">
            <el-switch
              v-model="menuForm.requireAlive"
              active-color="#13ce66"
              inactive-color="#ff4949">
            </el-switch>
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">
          <i class="el-icon-plus"></i> 添加新子菜单
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getMenuByRoleID, getAllRoles, addMenu, coverMenu } from "@/api/user";
import 'font-awesome/css/font-awesome.min.css';

export default {
  data() {
    return {
      menuForm: {
        parentId: '',
        namezh: "",
        path: "",
        name: "",
        requireAlive: false,
        component: "",
        iconCls: ''
      },
      rules: {
        namezh: [{ required: true, message: "请输入子菜单名称", trigger: "blur" }],
        path: [{ required: true, message: "请输入路径", trigger: "blur" }],
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        iconCls: [{ required: true, message: "请选择图标", trigger: "change" }],
        component: [{ required: true, message: "请输入组成组件", trigger: "blur" }],
      },
      addDialogVisible: false,
      allRoleType: [],
      userCondition: {
        roleId: null,
      },
      tableData: [],
      deleteDialogVisible: false,
      currentParent: {},
      selectedSubMenus: [],
      newMenu: []
    };
  },
  methods: {
    handleClose(done) {
      this.$confirm('确认关闭？修改将不会保存。')
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    async getAllRoleType() {
      try {
        const res = await getAllRoles();
        this.allRoleType = res.data || [];
        if (this.allRoleType.length > 0) {
          // this.$message({
          //   message: `已加载 ${this.allRoleType.length} 种用户身份`,
          //   type: 'success',
          //   duration: 2000
          // });
        }
      } catch (error) {
        this.$message.error("获取角色列表失败，请稍后重试");
        console.error(error);
      }
    },
    async search() {
      if (!this.userCondition.roleId) {
        this.$message.error("请选择身份");
        return;
      }
      
      try {
        const loading = this.$loading({
          lock: true,
          text: '正在加载菜单数据...',
          spinner: 'el-icon-loading',
          background: 'rgba(255, 255, 255, 0.7)'
        });
        
        const res = await getMenuByRoleID(this.userCondition.roleId);
        
        loading.close();
        
        if (res.data && res.data.length > 0) {
          this.tableData = this.buildTableData(res.data);
        } else {
          this.tableData = [];
          this.$message.warning("未找到相关菜单数据");
        }
      } catch (error) {
        this.$message.error("查询菜单失败，请稍后重试");
        console.error(error);
      }
    },
    buildTableData(data) {
      const map = new Map();
      const result = [];

      data.forEach((item) => {
        item.children = [];
        map.set(item.id, item);
      });

      data.forEach((item) => {
        if (item.parentId && map.has(item.parentId)) {
          map.get(item.parentId).children.push(item);
        } else {
          result.push(item);
        }
      });

      return result;
    },
    async submitForm() {
      this.$refs.menuForm.validate(async (valid) => {
        if (valid) {
          try {
            const loading = this.$loading({
              lock: true,
              text: '正在添加子菜单...',
              spinner: 'el-icon-loading',
              background: 'rgba(255, 255, 255, 0.7)'
            });
            
            await addMenu(this.userCondition.roleId, this.menuForm);
            
            loading.close();
            this.addDialogVisible = false;
            this.search();
          } catch (error) {
            this.$message.error("子菜单添加失败，请稍后重试");
            console.error(error);
          }
        } else {
          this.$message.error("请输入完整信息");
        }
      });
    },
    showAddDialog(parent) {
      this.currentParent = parent;
      this.menuForm = {
        parentId: parent.id,
        namezh: "",
        path: "",
        name: "",
        requireAlive: false,
        component: "",
        iconCls: ''
      };
      this.addDialogVisible = true;
    },
    showDeleteDialog(parent) {
      this.currentParent = parent;
      this.selectedSubMenus = [];
      this.deleteDialogVisible = true;
    },
    async confirmDeleteSubMenus() {
      if (this.selectedSubMenus.length === 0) {
        this.$message.warning("请选择要删除的子菜单！");
        return;
      }
      
      try {
        const loading = this.$loading({
          lock: true,
          text: '正在删除子菜单...',
          spinner: 'el-icon-loading',
          background: 'rgba(255, 255, 255, 0.7)'
        });
        
        await coverMenu(this.userCondition.roleId, this.selectedSubMenus);
        
        loading.close();
        
        // this.$message({
        //   message: `成功删除 ${this.selectedSubMenus.length} 个子菜单`,
        //   type: 'success'
        // });
        
        this.deleteDialogVisible = false;
        this.search();
      } catch (error) {
        this.$message.error("删除子菜单失败，请稍后重试");
        console.error(error);
      }
    },
    // editMenu(menu) {
    //   this.$message.info(`编辑子菜单: ${menu.namezh} - 该功能正在开发中`);
    // },
    // editMainMenu(menu) {
    //   this.$message.info(`编辑主菜单: ${menu.namezh} - 该功能正在开发中`);
    // }
  },
  async created() {
    await this.getAllRoleType();
  }
};
</script>

<style scoped>
.menu-management-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
  text-align: left;
}

.main-title {
  font-size: 28px;
  color: #303133;
  margin: 0;
  font-weight: 600;
  position: relative;
  display: inline-block;
}

.header-divider {
  width: 160px;
  height: 3px;
  background: linear-gradient(to right, #409EFF, #67C23A);
  margin: 8px 0 0;
  border-radius: 2px;
  align-items: center;
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #EBEEF5;
}

.card-header i {
  margin-right: 8px;
  font-size: 18px;
  color: #409EFF;
}

.card-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.query-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.search-form {
  display: flex;
  align-items: center;
}

.role-select {
  width: 240px;
}

.search-button {
  margin-left: 10px;
  border-radius: 20px;
  padding: 10px 20px;
}

.table-card {
  border-radius: 8px;
  margin-bottom: 24px;
}

.empty-data {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

.empty-data i {
  font-size: 48px;
  margin-bottom: 10px;
}

.menu-name {
  display: flex;
  align-items: center;
}

.menu-name i {
  margin-right: 8px;
  color: #409EFF;
}

.submenu-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.submenu-tag {
  cursor: pointer;
  margin-right: 8px;
  display: inline-flex;
  align-items: center;
}

.submenu-tag i {
  margin-right: 4px;
}

.no-submenu {
  color: #C0C4CC;
  font-style: italic;
  display: flex;
  align-items: center;
}

.no-submenu i {
  margin-right: 5px;
}

.action-buttons {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
}

.dialog-content {
  padding: 10px 0;
}

.dialog-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.dialog-header i {
  font-size: 22px;
  margin-right: 10px;
}

.submenu-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 15px;
}

.submenu-checkbox {
  display: flex;
  align-items: center;
  padding: 8px;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
}

.submenu-checkbox span {
  margin-right: 10px;
}

.parent-menu-info {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px dashed #EBEEF5;
}

.parent-menu-info .label {
  margin-right: 10px;
  font-weight: bold;
  color: #606266;
}

.menu-form {
  margin-top: 20px;
}

.icon-selector {
  display: flex;
  align-items: center;
}

.selected-icon {
  margin-left: 15px;
  display: flex;
  align-items: center;
  color: #409EFF;
}

.selected-icon i {
  margin-right: 8px;
  font-size: 18px;
}

.more-button {
  margin-left: 5px;
  border: 1px dashed #DCDFE6;
  border-radius: 50%;
  padding: 2px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 全局覆盖样式 */
:deep(.custom-dialog .el-dialog__header) {
  padding: 15px 20px;
  border-bottom: 1px solid #EBEEF5;
  background-color: #F5F7FA;
}

:deep(.custom-dialog .el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
}

:deep(.custom-dialog .el-dialog__body) {
  padding: 20px;
}

:deep(.custom-dialog .el-dialog__footer) {
  padding: 15px 20px;
  border-top: 1px solid #EBEEF5;
  background-color: #F5F7FA;
}
</style>