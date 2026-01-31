import AsyncStorage from "@react-native-async-storage/async-storage"
import { Link } from "expo-router"
import React, { useEffect, useState } from "react"
import { Dimensions, StyleSheet, Text, View } from "react-native"
import { PieChart } from "react-native-chart-kit"

type Task = {
  id: string
  title: string
  done: boolean
  category: "Work" | "Study" | "Personal"
}

export default function Stats() {
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    const data = await AsyncStorage.getItem("TASKS")
    if (data) setTasks(JSON.parse(data))
  }

  const countByCategory = (cat: Task["category"]) =>
    tasks.filter(t => t.category === cat).length

  const data = [
    {
      name: "Work",
      population: countByCategory("Work"),
      color: "#2196f3",
      legendFontColor: "#fff",
      legendFontSize: 14,
    },
    {
      name: "Study",
      population: countByCategory("Study"),
      color: "#4caf50",
      legendFontColor: "#fff",
      legendFontSize: 14,
    },
    {
      name: "Personal",
      population: countByCategory("Personal"),
      color: "#ff9800",
      legendFontColor: "#fff",
      legendFontSize: 14,
    },
  ]

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Task Distribution</Text>

      <PieChart
        data={data}
        width={Dimensions.get("window").width - 40}
        height={220}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
        chartConfig={{
          color: () => "#fff",
        }}
      />

      <Link href="/" style={styles.link}>
        ← Back
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: "#0d0d0d" },
  title: { color: "#fff", fontSize: 26, marginBottom: 20 },
  link: { color: "#00e5ff", marginTop: 20, fontSize: 16 },
})
