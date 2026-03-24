import java.util.*;

public class Solution {
    public static int[] maxSlidingWindow(int[] arr, int k) {
        if (arr.length == 0 || k == 0) return new int[0];
        int[] result = new int[arr.length - k + 1];
        Deque<Integer> dq = new LinkedList<>();
        
        for (int i = 0; i < arr.length; i++) {
            while (!dq.isEmpty() && dq.peek() < i - k + 1) {
                dq.poll();
            }
            while (!dq.isEmpty() && arr[dq.peekLast()] <= arr[i]) {
                dq.pollLast();
            }
            dq.offer(i);
            if (i >= k - 1) {
                result[i - k + 1] = arr[dq.peek()];
            }
        }
        return result;
    }

    public static void main(String[] args) {
        int[] arr = {1, 3, 1, 2, 0, 5};
        int[] result = maxSlidingWindow(arr, 3);
        for (int x : result) System.out.print(x + " ");
    }
}
