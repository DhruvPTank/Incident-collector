import { DataTypes, Sequelize } from 'sequelize';
import path from 'node:path';
import { APP_CONFIG } from '../app.config.js';
import { createAdminUser } from '../utils/admin.js';
// import sqlite from 'sqlite3';
// const sqlite3 = sqlite.verbose();

export const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.resolve('./prasangcollection.db'),
    logging: false
});


export const Users = sequelize.define('Users', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    ytkid: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    token: {
        type: DataTypes.TEXT,
    },
    is_admin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    timestamps: false,
    tableName: 'users'
});


export const Prasangs = sequelize.define('Prasangs', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    ytkid: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
            model: Users,
            key: 'ytkid'
        }
    },
    prasang_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: false
    },
    prasang_title:{
        type:DataTypes.STRING,
        allowNull:true
    },
    other_subject: {
        type: DataTypes.STRING,
        allowNull: true
    },
    details: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: "pending",
        validate: { isIn: [['pending', 'approved', 'rejected']] }
    },
    grade: {
        type: DataTypes.ENUM('A+', 'A', 'B+', 'B', 'C+', 'C'),
        validate: { isIn: [['A+', 'A', 'B+', 'B', 'C+', 'C']] },
        allowNull: true
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, { timestamps: false, tableName: 'prasangs' });

export const Files = sequelize.define('Files', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    prasang_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Prasangs,
            key: 'id'
        }
    },
    file_path: {
        type: DataTypes.STRING,
        allowNull: false
    },
    file_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // mimetype: {
    //     type: DataTypes.TEXT,
    // },
    // size: {
    //     type: DataTypes.NUMBER,
    // },
    // encoding: {
    //     type: DataTypes.encoding,
    // }
}, { timestamps: false, tableName: 'files' });


export const Subjects = sequelize.define('subjects',{
    subject_key:{ 
        type: DataTypes.TEXT,
        allowNull: false,
        primaryKey: true
    }, 
    subject:{
        type: DataTypes.TEXT,
        allowNull: false
    }
},{ timestamps: false, tableName: 'subjects' });
sequelize.sync();

Prasangs.belongsTo(Users, { foreignKey: 'ytkid', targetKey: 'ytkid' });
Prasangs.hasMany(Files, { foreignKey: 'prasang_id', as: 'files' });
// Files.belongsTo(Prasangs, { foreignKey: 'prasang_id' });
createAdminUser(APP_CONFIG.ADMIN_USER, APP_CONFIG.ADMIN_EMAIL, APP_CONFIG.ADMIN_PASS);