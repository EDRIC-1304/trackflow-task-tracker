import AsyncStorage from "@react-native-async-storage/async-storage"
import { LinearGradient } from "expo-linear-gradient"
import { Link } from "expo-router"
import React, { useEffect, useRef, useState } from "react"
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native"
import { GestureHandlerRootView, Swipeable } from "react-native-gesture-handler"
import Svg, { Circle } from "react-native-svg"

type Task = {
  id: string
  title: string
  done: boolean
  category: "Work" | "Study" | "Personal"
}

const STORAGE_KEY = "TASKS"
const RADIUS = 45
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function Home() {
  const [text, setText] = useState("")
  const [category, setCategory] = useState<Task["category"]>("Work")
  const [tasks, setTasks] = useState<Task[]>([])
  const [lastDeleted, setLastDeleted] = useState<Task | null>(null)

  const progressRef = useRef<any>(null)

  useEffect(() => {
    loadLocal()
  }, [])

  useEffect(() => {
    saveLocal()
  }, [tasks])

  const saveLocal = async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }

  const loadLocal = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY)
    if (data) setTasks(JSON.parse(data))
  }

  const addTask = () => {
    if (!text.trim()) return

    setTasks(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        title: text,
        done: false,
        category,
      },
    ])
    setText("")
  }

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  const deleteTask = (task: Task) => {
    setTasks(prev => prev.filter(t => t.id !== task.id))
    setLastDeleted(task)
  }

  const undoDelete = () => {
    if (!lastDeleted) return
    setTasks(prev => [...prev, lastDeleted])
    setLastDeleted(null)
  }

  const completed = tasks.filter(t => t.done).length
  const progress = tasks.length === 0 ? 0 : completed / tasks.length
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  const renderRightActions = (task: Task) => (
    <TouchableOpacity
      style={styles.deleteBox}
      onPress={() => deleteTask(task)}
    >
      <Text style={{ color: "#fff" }}>Delete</Text>
    </TouchableOpacity>
  )

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#0f2027", "#203a43", "#2c5364"]}
        style={styles.container}
      >
        <Text style={styles.title}>Tracker Pro</Text>

        {/* Progress Ring */}
        <View style={styles.ringBox}>
          <Svg width={120} height={120}>
            <Circle
              cx={60}
              cy={60}
              r={RADIUS}
              stroke="#333"
              strokeWidth={10}
              fill="none"
            />
            <Circle
              cx={60}
              cy={60}
              r={RADIUS}
              stroke="#00e5ff"
              strokeWidth={10}
              fill="none"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              rotation={-90}
              origin="60,60"
            />
          </Svg>
          <Text style={styles.percentText}>
            {Math.round(progress * 100)}%
          </Text>
        </View>

        {/* Input */}
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            value={text}
            placeholder="Task..."
            placeholderTextColor="#aaa"
            onChangeText={setText}
          />

          <TouchableOpacity style={styles.addBtn} onPress={addTask}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Category Selector */}
        <View style={styles.catRow}>
          {["Work", "Study", "Personal"].map(c => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c as any)}
              style={[
                styles.catBtn,
                category === c && styles.catActive,
              ]}
            >
              <Text style={{ color: "#fff" }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={tasks}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <Swipeable
              renderRightActions={() => renderRightActions(item)}
            >
              <TouchableOpacity
                style={[styles.task, item.done && styles.done]}
                onPress={() => toggleTask(item.id)}
              >
                <Text style={styles.taskText}>
                  {item.done ? "✓ " : "○ "}
                  [{item.category}] {item.title}
                </Text>
              </TouchableOpacity>
            </Swipeable>
          )}
        />

        {lastDeleted && (
          <TouchableOpacity style={styles.undoBar} onPress={undoDelete}>
            <Text style={{ color: "#fff" }}>Task deleted — UNDO</Text>
          </TouchableOpacity>
        )}

        <Link href="/stats" style={styles.fab}>
          📊
        </Link>
      </LinearGradient>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { color: "#fff", fontSize: 30, fontWeight: "bold" },

  ringBox: { alignItems: "center", marginVertical: 20 },
  percentText: {
    position: "absolute",
    top: 45,
    fontSize: 22,
    color: "#fff",
  },

  row: { flexDirection: "row", marginBottom: 10 },
  input: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 12,
    borderRadius: 14,
    color: "#fff",
  },
  addBtn: {
    width: 60,
    marginLeft: 10,
    backgroundColor: "#00bcd4",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { fontSize: 22, color: "#fff" },

  catRow: { flexDirection: "row", marginBottom: 15 },
  catBtn: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#444",
    marginRight: 10,
  },
  catActive: { backgroundColor: "#00e5ff" },

  task: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  done: { backgroundColor: "#1b5e20" },
  taskText: { color: "#fff", fontSize: 16 },

  deleteBox: {
    backgroundColor: "#f44336",
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    borderRadius: 14,
    marginBottom: 10,
  },

  undoBar: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    padding: 15,
    backgroundColor: "#333",
    borderRadius: 12,
    alignItems: "center",
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 100,
    backgroundColor: "#ff9800",
    padding: 18,
    borderRadius: 30,
    fontSize: 20,
  },
})
