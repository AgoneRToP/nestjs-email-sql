import { Column, DataType, Model, Table } from 'sequelize-typescript';

enum UserStatus {
  inactive = 'inactive',
  active = 'active',
}

@Table({ tableName: 'users', timestamps: true, paranoid: true })
export class User extends Model {
  @Column({ type: DataType.STRING(256) })
  name: string;

  @Column({ type: DataType.STRING, unique: true })
  email: string;

  @Column({ type: DataType.STRING(256) })
  password: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserStatus)),
    defaultValue: UserStatus.inactive,
  })
  status: UserStatus;
}
