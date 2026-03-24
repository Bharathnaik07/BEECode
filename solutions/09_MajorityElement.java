import java.util.*;

public class Solution {
    public static int majorityElement(int[] arr) {
        Map<Integer, Integer> map = new HashMap<>();
        int n = arr.length / 2;
        for (int x : arr) {
            map.put(x, map.getOrDefault(x, 0) + 1);
        }
        for (int key : map.keySet()) {
            if (map.get(key) > n) {
                return key;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] arr = {3, 2, 3};
        System.out.println(majorityElement(arr));
    }
}
