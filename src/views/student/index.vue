<template>
  <div class="app-container">
    <!--搜索表单-->
    <el-form :inline="true" :model="searchStudent" class="demo-form-inline">
      <el-form-item label="学员姓名">
        <el-input v-model="searchStudent.studentName" placeholder="请输入学员姓名"></el-input>
      </el-form-item>
      <el-form-item label="学号">
        <el-input v-model="searchStudent.studentId" placeholder="请输入学号"></el-input>
      </el-form-item>
      <el-form-item label="最高学历">
        <el-select v-model="searchStudent.education" placeholder="请选择">
          <el-option label="初中" value="1"></el-option>
          <el-option label="高中" value="2"></el-option>
          <el-option label="大专" value="3"></el-option>
          <el-option label="本科" value="4"></el-option>
          <el-option label="硕士" value="5"></el-option>
          <el-option label="博士" value="6"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="所属班级">
        <el-select v-model="searchStudent.classId" placeholder="请选择">
          <el-option v-for="classItem in classList" :key="classItem.id" :label="classItem.className"
            :value="classItem.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
      </el-form-item>
    </el-form>

    <!-- 按钮 -->
    <el-row>
      <el-button type="primary" size="medium" @click="handleAdd">+ 添加学员</el-button>
      <el-button type="danger" size="medium" @click="deleteByIds"> - 批量删除</el-button>
    </el-row>

    <!-- 添加/编辑学员对话框表单 -->
    <el-dialog :title="studentInfo.id ? '编辑学员' : '新增学员'" :visible.sync="dialogVisible" width="30%" @close="resetForm">
      <el-form ref="studentForm" :model="studentInfo" :rules="rules" label-width="100px" size="mini">
        <el-form-item label="学员姓名" prop="studentName">
          <el-input v-model="studentInfo.studentName" placeholder="请输入学员姓名" clearable></el-input>
        </el-form-item>

        <el-form-item label="学号" prop="studentId">
          <el-input v-model="studentInfo.studentId" placeholder="请输入学号" clearable></el-input>
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <el-select v-model="studentInfo.gender" placeholder="请选择" style="width:100%">
            <el-option v-for="item in genderList" :key="item.value" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="手机号" prop="phoneNumber">
          <el-input v-model="studentInfo.phoneNumber" placeholder="请输入手机号" clearable></el-input>
        </el-form-item>

        <el-form-item label="最高学历" prop="education">
          <el-select v-model="studentInfo.education" placeholder="请选择" style="width:100%">
            <el-option v-for="item in eduList" :key="item.value" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="所属班级" prop="classId">
          <el-select v-model="studentInfo.classId" placeholder="请选择">
            <el-option v-for="classItem in classList" :key="classItem.id" :label="classItem.className"
              :value="classItem.id"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm">提交</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!--表格-->
    <template>
      <el-table :data="tableData" style="width: 100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" align="center"></el-table-column>
        <el-table-column prop="studentName" label="姓名" align="center"></el-table-column>
        <el-table-column prop="studentId" label="学号" align="center"></el-table-column>
        <el-table-column prop="className" label="班级" align="center" width="150"></el-table-column>
        <el-table-column align="center" label="性别">
          <template slot-scope="scope">
            <span style="margin-right: 10px">
              {{ scope.row.gender == "1" ? "男" : "女" }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phoneNumber" label="手机号" align="center"></el-table-column>
        <el-table-column align="center" label="最高学历">
          <template slot-scope="scope">
            <span v-if="scope.row.education == 1">初中</span>
            <span v-else-if="scope.row.education == 2">高中</span>
            <span v-else-if="scope.row.education == 3">大专</span>
            <span v-else-if="scope.row.education == 4">本科</span>
            <span v-else-if="scope.row.education == 5">硕士</span>
            <span v-else-if="scope.row.education == 6">博士</span>
            <span v-else>未知</span>
          </template>
        </el-table-column>
        <el-table-column prop="violationCount" label="违纪次数" align="center"></el-table-column>
        <el-table-column prop="violationPoints" label="违纪扣分" align="center"></el-table-column>
        <el-table-column align="center" label="最后操作时间" width="200">
          <template slot-scope="scope">
            {{ scope.row.updateTime ? scope.row.updateTime.replace('T', ' ') : '' }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="210">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="editStudent(scope.row.id)">编辑</el-button>
            <el-button type="warning" size="small" @click="handleViolation(scope.row.id)">违纪</el-button>
            <el-button type="danger" size="small" @click="deleteById(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!--分页工具条-->
    <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :background="background"
      :current-page="currentPage" :page-sizes="[5, 10, 15, 20]" :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper" :total="totalCount">
    </el-pagination>
  </div>
</template>

<script>
import { page, add, update, deleteById, getById, batchDelete, recordViolation } from "@/api/student.js";
import { getClassList } from "@/api/classes.js";
import { getToken } from '@/utils/auth';

export default {
  data() {
    return {
      background: true,
      pageSize: 10,
      totalCount: 0,
      currentPage: 1,
      dialogVisible: false,
      multipleSelection: [],

      searchStudent: {
        studentName: "",
        studentId: "",
        education: "",
        classId: ""
      },

      genderList: [{ id: 1, name: "男" }, { id: 2, name: "女" }],
      eduList: [
        { id: 1, name: "初中" },
        { id: 2, name: "高中" },
        { id: 3, name: "大专" },
        { id: 4, name: "本科" },
        { id: 5, name: "硕士" },
        { id: 6, name: "博士" }
      ],
      tableData: [],
      studentInfo: {
        id: null,
        studentName: '',
        studentId: '',
        gender: '',
        phoneNumber: '',
        education: '',
        classId: '',
        violationCount: 0,  // 初始化默认值
        violationPoints: 0  // 初始化默认值
      },
      classList: [],

      rules: {
        studentName: [
          { required: true, message: '请输入学员姓名', trigger: 'blur' }
        ],
        studentId: [
          { required: true, message: '请输入学号', trigger: 'blur' }
        ],
        gender: [
          { required: true, message: '请选择性别', trigger: 'change' }
        ],
        phoneNumber: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ],
        education: [
          { required: true, message: '请选择最高学历', trigger: 'change' }
        ],
        classId: [
          { required: true, message: '请选择所属班级', trigger: 'change' }
        ]
      }
    };
  },

  mounted() {
    this.getPageData();
    this.fetchClassList();
  },

  methods: {
    // 查询方法
    onSubmit() {
      this.currentPage = 1;
      this.getPageData();
    },

    // 获取班级列表
    async fetchClassList() {
      try {
        const res = await getClassList();
        if (res.data.code === 1) {
          this.classList = res.data.data || [];
        } else {
          this.$message.error(res.data.msg || "获取班级列表失败");
        }
      } catch (error) {
        this.$message.error("请求班级列表出错");
        console.error("获取班级列表错误:", error);
      }
    },

    // 获取分页数据
    async getPageData() {
      try {
        const params = {
          page: this.currentPage,
          pageSize: this.pageSize,
          studentName: this.searchStudent.studentName || undefined,
          studentId: this.searchStudent.studentId || undefined,
          education: this.searchStudent.education || undefined,
          classId: this.searchStudent.classId || undefined
        };

        const filteredParams = Object.fromEntries(
          Object.entries(params).filter(([_, v]) => v !== undefined)
        );

        const res = await page(filteredParams);
        if (res.data.code === 1) {
          this.tableData = res.data.data?.rows || [];
          this.totalCount = res.data.data?.total || 0;
        } else {
          this.$message.error(res.data.msg || "获取学员列表失败");
        }
      } catch (error) {
        this.$message.error("请求学员列表出错");
        console.error("获取学员列表错误:", error);
      }
    },

    // 表单提交
    submitForm() {
      this.$refs.studentForm.validate(async (valid) => {
        if (!valid) return;

        try {
          const isEdit = !!this.studentInfo.id;
          const operation = isEdit ? update(this.studentInfo) : add(this.studentInfo);
          const res = await operation;

          if (res.data.code === 1) {
            this.$message.success(isEdit ? "更新成功" : "添加成功");
            this.dialogVisible = false;
            this.getPageData();
          } else {
            this.$message.error(res.data.msg || (isEdit ? "更新失败" : "添加失败"));
          }
        } catch (error) {
          this.$message.error("操作失败");
          console.error("保存学员错误:", error);
        }
      });
    },

    // 编辑学员
    async editStudent(id) {
      try {
        const res = await getById(id);
        if (res.data.code === 1) {
          this.studentInfo = JSON.parse(JSON.stringify(res.data.data));
          this.dialogVisible = true;
        } else {
          this.$message.error(res.data.msg || "获取学员详情失败");
        }
      } catch (error) {
        this.$message.error("请求学员详情出错");
        console.error("获取学员详情错误:", error);
      }
    },

    // 新增学员
    handleAdd() {
      this.studentInfo = {
        id: null,
        studentName: '',
        studentId: '',
        gender: '',
        phoneNumber: '',
        education: '',
        classId: '',
      };
      this.dialogVisible = true;
    },

    // 重置表单
    resetForm() {
      if (this.$refs.studentForm) {
        this.$refs.studentForm.resetFields();
      }
      this.studentInfo = {
        id: null,
        studentName: '',
        studentId: '',
        gender: '',
        phoneNumber: '',
        education: '',
        classId: ''
      };
    },

    // 删除学员信息
    async deleteById(id) {
      try {
        await this.$confirm("此操作将删除该数据, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });

        const res = await deleteById(id);
        if (res.data.code == 1) {
          this.$message.success("删除成功");
          this.getPageData();
        } else {
          this.$message.error(res.data.msg || "删除失败");
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error("删除失败");
        }
      }
    },

    // 批量删除
    async deleteByIds() {
      if (this.multipleSelection.length === 0) {
        this.$message.warning("请至少选择一条记录");
        return;
      }

      try {
        await this.$confirm("此操作将删除选中数据, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });

        const ids = this.multipleSelection.map(item => item.id);
        const res = await batchDelete(ids);

        if (res.data.code === 1) {
          this.$message.success("批量删除成功");
          this.getPageData();
        } else {
          this.$message.error(res.data.msg || "批量删除失败");
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error("批量删除失败");
        }
      }
    },

    // 表格选择变化
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },

    async handleViolation(id) {
      try {
        const { value } = await this.$prompt('请输入违纪扣分', '违纪操作', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPattern: /^[1-9]\d*$/,
          inputErrorMessage: '请输入正整数'
        });

        const res = await recordViolation(id, 1, parseInt(value)); // 默认违纪次数为1

        if (res.data.code === 1) {
          this.$message.success('违纪记录成功');
          this.getPageData();
        } else {
          this.$message.error(res.data.msg || '操作失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.message || '记录违纪失败');
        }
      }
    },

    // 分页相关方法
    handleSizeChange(val) {
      this.pageSize = val;
      this.getPageData();
    },

    handleCurrentChange(val) {
      this.currentPage = val;
      this.getPageData();
    }
  }
};
</script>

<style>
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
}
</style>